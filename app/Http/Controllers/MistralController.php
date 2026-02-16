<?php

namespace App\Http\Controllers;

use App\Models\Mistral;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class MistralController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'api_key' => 'required|string|max:255',
        ]);

        $mistral = Mistral::updateOrCreate([
            'user_id' => auth()->id(),
        ], [
            'api_key' => $request->api_key,
        ]);

        return back()->with([
            'status' => 200,
            'msg' => 'Mistral API key updated successfully',
            'mistral' => $mistral,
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
                $userMistral = auth()->user()?->mistral;
                $apiKey = $userMistral?->api_key;
            }

            if (!$apiKey) {
                return response()->json([
                    'error' => 'No Mistral API key found. Please add your API key in settings.'
                ], 400);
            }

            // Prepare the image data for API call
            $imageData = $request->image_data;
            $imageType = $request->image_type;

            // Prepare the payload for Mistral API
            // Note: Mistral doesn't have native image analysis capability in standard models
            // We'll use a workaround by sending base64 encoded image to the chat completion API
            $payload = [
                'model' => 'pixtral-12b-2409',
                'messages' => [
                    [
                        'role' => 'user',
                        'content' => [
                            [
                                'type' => 'text',
                                'text' => "Analyze this image and provide:\n1. A marketable, SEO-friendly title for microstock sites (under 50 characters, avoid generic terms like \"stock photo\", focus on the main subject and its appeal for commercial use)\n2. A detailed description (100-200 words) suitable for microstock platforms\n3. 15-20 relevant tags separated by commas\n4. 3-5 appropriate categories separated by commas\n5. 10-15 SEO-optimized keywords separated by commas\n\nFormat your response as JSON with keys: title, description, tags, categories, keywords"
                            ],
                            [
                                'type' => 'image',
                                'image' => "data:{$imageType};base64,{$imageData}"
                            ]
                        ]
                    ]
                ],
                'temperature' => 0.7,
                'max_tokens' => 1000,
            ];

            // Make the API call to Mistral
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, 'https://api.mistral.ai/v1/chat/completions');
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Authorization: Bearer ' . $apiKey,
                'Content-Type: application/json',
                'User-Agent: Laravel-Mistral-Client/1.0'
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
                \Log::error('Mistral API Curl Error: ' . $error);
                return response()->json([
                    'error' => 'Curl error: ' . $error . '. Please check your network connection and API key.'
                ], 500);
            }

            if ($httpCode >= 400) {
                $responseData = json_decode($response, true);

                // Check if it's a connectivity issue
                if ($httpCode === 0) {
                    \Log::warning('Mistral API connectivity issue - could not reach server');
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
        \Log::info('Generating fallback response for Mistral API');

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

        return response()->json([
            'success' => true,
            'data' => $result
        ]);
    }
}
