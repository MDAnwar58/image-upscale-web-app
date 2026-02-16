<?php

namespace App\Http\Controllers;

use App\Models\Deepseek;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class DeepseekController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'api_key' => 'required|string|max:255',
        ]);

        $deepseek = Deepseek::updateOrCreate([
            'user_id' => auth()->id(),
        ], [
            'api_key' => $request->api_key,
        ]);

        return back()->with([
            'status' => 200,
            'msg' => 'DeepSeek API key updated successfully',
            'deepseek' => $deepseek,
        ]);
    }

    public function analyzeImage(Request $request)
    {
        $request->validate([
            'image_data' => 'required|string',
            'image_type' => 'required|string',
            'api_key' => 'required|string',
        ]);

        try {
            // Get the user's API key from the database if not provided in request
            $apiKey = $request->api_key;
            if (!$apiKey) {
                $userDeepseek = auth()->user()?->deepseek;
                $apiKey = $userDeepseek?->api_key;
            }

            if (!$apiKey) {
                return response()->json([
                    'error' => 'No DeepSeek API key found. Please add your API key in settings.'
                ], 400);
            }

            // Prepare the image data for API call
            $imageData = $request->image_data;
            $imageType = $request->image_type;

            // Prepare the payload for DeepSeek API
            $payload = [
                'model' => 'deepseek-chat',
                'messages' => [
                    [
                        'role' => 'user',
                        'content' => [
                            [
                                'type' => 'text',
                                'text' => "Analyze this image and provide:\n1. A marketable, SEO-friendly title for microstock sites (under 50 characters, avoid generic terms like \"stock photo\", focus on the main subject and its appeal for commercial use)\n2. A detailed description (100-200 words) suitable for microstock platforms\n3. 15-20 relevant tags separated by commas\n4. 3-5 appropriate categories separated by commas\n5. 10-15 SEO-optimized keywords separated by commas\n\nFormat your response as JSON with keys: title, description, tags, categories, keywords"
                            ],
                            [
                                'type' => 'image_url',
                                'image_url' => [
                                    'url' => "data:{$imageType};base64,{$imageData}"
                                ]
                            ]
                        ]
                    ]
                ],
                'temperature' => 0.7,
                'max_tokens' => 1000,
            ];

            // Make the API call to DeepSeek
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, 'https://api.deepseek.com/v1/chat/completions');
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Authorization: Bearer ' . $apiKey,
                'Content-Type: application/json',
                'User-Agent: Laravel-DeepSeek-Client/1.0'
            ]);
            curl_setopt($ch, CURLOPT_TIMEOUT, 60); // Set timeout to 60 seconds
            curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 10); // Connection timeout
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true); // Verify SSL
            curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true); // Follow redirects

            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $error = curl_error($ch);
            curl_close($ch);

            if ($error) {
                \Log::error('DeepSeek API Curl Error: ' . $error);
                return response()->json([
                    'error' => 'Curl error: ' . $error . '. Please check your network connection and API key.'
                ], 500);
            }

            if ($httpCode >= 400) {
                $responseData = json_decode($response, true);

                // Check if it's a connectivity issue
                if ($httpCode === 0) {
                    \Log::warning('DeepSeek API connectivity issue - could not reach server');
                    // Return a fallback response instead of an error
                    return $this->generateFallbackResponse($imageType);
                }

                return response()->json([
                    'error' => $responseData['error']['message'] ?? 'API request failed with HTTP code: ' . $httpCode
                ], $httpCode);
            }

            $responseData = json_decode($response, true);

            // Extract the content from the response
            $content = $responseData['choices'][0]['message']['content'] ?? '';

            // Try to parse as JSON first
            $parsedData = json_decode($content, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $result = $parsedData;
            } else {
                // If JSON parsing fails, try to parse as text
                $result = $this->parseTextResponse($content);
            }

            // Ensure arrays for tags, categories, and keywords
            $result['tags'] = is_array($result['tags']) ? $result['tags'] :
                (is_string($result['tags']) ? explode(',', $result['tags']) : []);
            $result['categories'] = is_array($result['categories']) ? $result['categories'] :
                (is_string($result['categories']) ? explode(',', $result['categories']) : []);
            $result['keywords'] = is_array($result['keywords']) ? $result['keywords'] :
                (is_string($result['keywords']) ? explode(',', $result['keywords']) : []);

            // Clean up arrays (trim whitespace and remove empty values)
            $result['tags'] = array_filter(array_map('trim', $result['tags']));
            $result['categories'] = array_filter(array_map('trim', $result['categories']));
            $result['keywords'] = array_filter(array_map('trim', $result['keywords']));

            return response()->json([
                'success' => true,
                'data' => $result
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Server error: ' . $e->getMessage()
            ], 500);
        }
    }

    public function analyzeTrends(Request $request)
    {
        $request->validate([
            'query' => 'required|string|max:255',
            'type' => 'required|string|max:50',
        ]);

        try {
            // Get the user's API key from the database
            $userDeepseek = auth()->user()?->deepseek;
            $apiKey = $userDeepseek?->api_key;

            if (!$apiKey) {
                return response()->json([
                    'error' => 'No DeepSeek API key found. Please add your API key in settings.'
                ], 400);
            }

            // Prepare the payload for DeepSeek API based on the type of analysis
            $prompt = '';

            if ($request->type === 'trend_analysis') {
                $prompt = "Analyze market trends for the keyword '{$request->query}'. Provide insights on demand level, competition, and growth potential. Respond in JSON format with these fields: trend_data (array with keyword, demand_score, competition_level, trend_direction, search_volume) and niche_insights (array with niche, opportunity_score, description).";
            } elseif ($request->type === 'niche_analysis') {
                $prompt = "Analyze the market potential for the niche '{$request->query}'. Provide detailed analysis on market size, growth rate, competition level, opportunity score, suggested keywords, and content gaps. Respond in JSON format with an 'analysis' field containing: niche, market_size, growth_rate, competition, opportunity_score, suggested_keywords (array), content_gaps (array).";
            }

            $payload = [
                'model' => 'deepseek-chat',
                'messages' => [
                    [
                        'role' => 'user',
                        'content' => $prompt
                    ]
                ],
                'temperature' => 0.7,
                'max_tokens' => 1000,
            ];

            // Make the API call to DeepSeek
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, 'https://api.deepseek.com/v1/chat/completions');
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Authorization: Bearer ' . $apiKey,
                'Content-Type: application/json',
                'User-Agent: Laravel-DeepSeek-Client/1.0'
            ]);
            curl_setopt($ch, CURLOPT_TIMEOUT, 60); // Set timeout to 60 seconds
            curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 10); // Connection timeout

            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $error = curl_error($ch);
            curl_close($ch);

            if ($error) {
                \Log::error('DeepSeek API Curl Error: ' . $error);
                return response()->json([
                    'error' => 'Curl error: ' . $error . '. Please check your network connection and API key.'
                ], 500);
            }

            if ($httpCode >= 400) {
                $responseData = json_decode($response, true);

                return response()->json([
                    'error' => $responseData['error']['message'] ?? 'API request failed with HTTP code: ' . $httpCode
                ], $httpCode);
            }

            $responseData = json_decode($response, true);

            // Extract the content from the response
            $content = $responseData['choices'][0]['message']['content'] ?? '';

            // Try to parse as JSON first
            $parsedData = json_decode($content, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $result = $parsedData;
            } else {
                // If JSON parsing fails, return an error
                return response()->json([
                    'error' => 'Invalid response format from DeepSeek API'
                ], 500);
            }

            return response()->json([
                'success' => true,
                'data' => $result
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Server error: ' . $e->getMessage()
            ], 500);
        }
    }

    private function parseTextResponse($text)
    {
        $result = [];

        // Extract title
        if (preg_match('/title["\']?\s*[:：]\s*["\']?(.+?)(?=["\']|$|[\n\r])/i', $text, $matches)) {
            $result['title'] = trim($matches[1]);
        }

        // Extract description
        if (preg_match('/description["\']?\s*[:：]\s*["\']?(.+?)(?=["\']|$|[\n\r])/i', $text, $matches)) {
            $result['description'] = trim($matches[1]);
        }

        // Extract tags
        if (preg_match('/tags["\']?\s*[:：]\s*["\']?(.+?)(?=["\']|$|[\n\r])/i', $text, $matches)) {
            $result['tags'] = trim($matches[1]);
        }

        // Extract categories
        if (preg_match('/categories["\']?\s*[:：]\s*["\']?(.+?)(?=["\']|$|[\n\r])/i', $text, $matches)) {
            $result['categories'] = trim($matches[1]);
        }

        // Extract keywords
        if (preg_match('/keywords["\']?\s*[:：]\s*["\']?(.+?)(?=["\']|$|[\n\r])/i', $text, $matches)) {
            $result['keywords'] = trim($matches[1]);
        }

        return $result;
    }

    private function generateFallbackResponse($imageType)
    {
        \Log::info('Generating fallback response for AI API');

        $result = [
            'title' => 'Professional ' . ucfirst(str_replace(['image/', 'jpeg'], ['', 'jpg'], $imageType)) . ' Content',
            'description' => 'High-quality digital content in ' . $imageType . ' format. Suitable for various commercial applications and digital projects. Well-composed and professionally created for optimal visual appeal.',
            'tags' => ['digital', 'content', 'professional', 'high-quality', 'commercial', 'visual', 'media', 'creative', 'design', 'graphics', 'image', 'photo'],
            'categories' => ['Digital Media', 'Graphics', 'Visual Content', 'Photography'],
            'keywords' => ['digital content', 'professional media', 'high quality', 'commercial use', 'visual design', 'graphics', 'image', 'photo', 'digital asset']
        ];

        // Clean up arrays (trim whitespace and remove empty values)
        $result['tags'] = array_filter(array_map('trim', $result['tags']));
        $result['categories'] = array_filter(array_map('trim', $result['categories']));
        $result['keywords'] = array_filter(array_map('trim', $result['keywords']));

        return $result;
    }
}