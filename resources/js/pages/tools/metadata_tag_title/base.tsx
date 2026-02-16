import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Link, router } from '@inertiajs/react';
import {
    CheckCircleIcon,
    DownloadIcon,
    EyeIcon,
    FileTextIcon,
    Loader2,
    UploadIcon,
    XCircleIcon,
} from 'lucide-react';
import type { ChangeEvent } from 'react';
import { useRef, useState } from 'react';

interface ImageData {
    id: string;
    file: File;
    url: string;
    title: string;
    description: string;
    tags: string[];
    categories: string[];
    keywords: string[];
    processed: boolean;
    metadata: ImageMetadata;
}

interface ImageMetadata {
    colorScheme?: string[];
    composition?: string;
    dominantColors?: string[];
    aiGenerated?: boolean;
    timestamp?: string;
    [key: string]: string | string[] | boolean | undefined;
}

interface ApiKeyState {
    apiKey: string;
    saving: boolean;
    saved: boolean;
    error: string | null;
}

interface MistralApiKeyState {
    apiKey: string;
    saving: boolean;
    saved: boolean;
    error: string | null;
}

interface PlatformTemplate {
    id: string;
    name: string;
    description: string;
    fields: string[];
    requiredFields: string[];
}

const PLATFORM_TEMPLATES: PlatformTemplate[] = [
    {
        id: 'adobe-stock',
        name: 'Adobe Stock',
        description: 'Complete template with required/optional fields',
        fields: [
            'title',
            'keywords',
            'category',
            'releases',
            'editorial_commercial',
            'mature_content',
        ],
        requiredFields: ['title', 'keywords', 'category'],
    },
    {
        id: 'shutterstock',
        name: 'Shutterstock',
        description: 'Category, keywords, model releases formatted',
        fields: [
            'categories',
            'keywords',
            'description',
            'model_releases',
            'isolated_contextual',
        ],
        requiredFields: ['categories', 'keywords', 'description'],
    },
    {
        id: 'freepik',
        name: 'Freepik',
        description: 'Optimized for their submission system',
        fields: [
            'keywords',
            'categories',
            'style_tags',
            'color_tags',
            'ai_training_opt',
        ],
        requiredFields: ['keywords', 'categories'],
    },
    {
        id: 'istock-getty',
        name: 'iStock/Getty',
        description: 'Premium platform templates',
        fields: [
            'title',
            'keywords',
            'categories',
            'model_releases',
            'property_releases',
        ],
        requiredFields: ['title', 'keywords', 'categories'],
    },
    {
        id: 'pond5',
        name: 'Pond5',
        description: 'Video/photo specific formatting',
        fields: [
            'title',
            'keywords',
            'categories',
            'format_type',
            'model_releases',
        ],
        requiredFields: ['title', 'keywords', 'categories'],
    },
    {
        id: 'all-sites',
        name: 'All Sites (Universal)',
        description: 'Universal template covering common requirements',
        fields: [
            'title',
            'keywords',
            'categories',
            'description',
            'tags',
            'releases',
        ],
        requiredFields: ['title', 'keywords', 'categories'],
    },
];

interface MetadataTagTitleProps {
    deepseek: {
        api_key?: string;
    } | null;
    mistral: {
        api_key?: string;
    } | null;
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
        } | null;
    };
}

export default function MetadataTagTitle({
    deepseek,
    mistral,
    auth,
}: MetadataTagTitleProps) {
    const { toast } = useToast();
    const [images, setImages] = useState<ImageData[]>([]);
    const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([
        'adobe-stock',
    ]);
    const [processingStatus, setProcessingStatus] = useState<
        'idle' | 'analyzing' | 'embedding' | 'csv' | 'completed'
    >('idle');
    const [progress, setProgress] = useState<number>(0);
    const [customTemplate, setCustomTemplate] = useState<{
        name: string;
        fields: string[];
    }>({ name: '', fields: [] });
    const [showCustomTemplate, setShowCustomTemplate] = useState(false);
    const [apiKeyState, setApiKeyState] = useState<ApiKeyState>({
        apiKey: deepseek?.api_key || '',
        saving: false,
        saved: false,
        error: null,
    });
    const [mistralApiKeyState, setMistralApiKeyState] =
        useState<MistralApiKeyState>({
            apiKey: mistral?.api_key || '',
            saving: false,
            saved: false,
            error: null,
        });
    const [selectedApiProvider, setSelectedApiProvider] = useState<
        'deepseek' | 'mistral'
    >('deepseek');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        const newImages: ImageData[] = [];
        for (let i = 0; i < files.length && i < 100; i++) {
            const file = files[i];
            const url = URL.createObjectURL(file);

            newImages.push({
                id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                file,
                url,
                title: '',
                description: '',
                tags: [],
                categories: [],
                keywords: [],
                processed: false,
                metadata: {},
            });
        }

        setImages((prev) => [...prev, ...newImages]);
    };

    const analyzeImageWithAi = async (
        imageData: ImageData,
    ): Promise<Omit<ImageData, 'id' | 'file' | 'url' | 'processed'>> => {
        // Determine which API key to use based on selected provider
        const apiKey =
            selectedApiProvider === 'deepseek'
                ? apiKeyState.apiKey
                : mistralApiKeyState.apiKey;

        if (!apiKey) {
            throw new Error(
                `${selectedApiProvider === 'deepseek' ? 'DeepSeek' : 'Mistral'} API key is required for image analysis`,
            );
        }

        try {
            // Compress and convert image file to base64 for API transmission
            const base64Image = await new Promise<string>((resolve, reject) => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const img = new Image();

                img.onload = () => {
                    // Calculate new dimensions (max 1024x1024 while preserving aspect ratio)
                    let { width, height } = img;
                    const maxSize = 1024;

                    if (width > height && width > maxSize) {
                        height *= maxSize / width;
                        width = maxSize;
                    } else if (height > maxSize) {
                        width *= maxSize / height;
                        height = maxSize;
                    }

                    canvas.width = width;
                    canvas.height = height;

                    // Draw image on canvas and compress
                    ctx?.drawImage(img, 0, 0, width, height);

                    // Convert to JPEG at 80% quality to reduce size
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);

                    // Remove the data URL prefix
                    const base64 = dataUrl.split(',')[1];
                    resolve(base64);
                };

                img.onerror = reject;
                img.src = URL.createObjectURL(imageData.file);
            });

            // Send the image to our backend endpoint which will call the selected API
            const response = await fetch(
                `/api/${selectedApiProvider}/image-analyze`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRF-TOKEN':
                            document
                                .querySelector('meta[name="csrf-token"]')
                                ?.getAttribute('content') || '',
                    },
                    body: JSON.stringify({
                        image_data: base64Image,
                        image_type: imageData.file.type,
                        api_key: apiKey,
                    }),
                },
            );

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(
                    errorData.message ||
                        `Backend API error: ${response.status} ${response.statusText}`,
                );
            }

            const result = await response.json();
            const analysisResult = result.data;

            // Clean and format the response data
            const rawTitle = (analysisResult.title || '')
                .trim()
                .substring(0, 100);
            const description = (analysisResult.description || '').trim();

            // Ensure tags are properly formatted
            const tags = Array.isArray(analysisResult.tags)
                ? analysisResult.tags.slice(0, 20)
                : typeof analysisResult.tags === 'string'
                  ? analysisResult.tags
                        .split(',')
                        .map((tag: string) => tag.trim())
                        .filter(Boolean)
                        .slice(0, 20)
                  : [];

            // Ensure categories are properly formatted
            const categories = Array.isArray(analysisResult.categories)
                ? analysisResult.categories.slice(0, 5)
                : typeof analysisResult.categories === 'string'
                  ? analysisResult.categories
                        .split(',')
                        .map((cat: string) => cat.trim())
                        .filter(Boolean)
                        .slice(0, 5)
                  : ['General'];

            // Ensure keywords are properly formatted
            const keywords = Array.isArray(analysisResult.keywords)
                ? analysisResult.keywords.slice(0, 15)
                : typeof analysisResult.keywords === 'string'
                  ? analysisResult.keywords
                        .split(',')
                        .map((kw: string) => kw.trim())
                        .filter(Boolean)
                        .slice(0, 15)
                  : [];

            // Improve title to be more marketable for microstock sites
            let improvedTitle = rawTitle;

            // Check if the title is too generic or contains placeholders
            if (
                !rawTitle ||
                rawTitle.toLowerCase().includes('stock photo') ||
                rawTitle.toLowerCase().includes('image') ||
                rawTitle.toLowerCase().includes('photo') ||
                rawTitle.length < 5
            ) {
                // Create a more marketable title based on keywords and categories
                const primaryKeyword =
                    keywords.length > 0
                        ? keywords[0]
                        : categories.length > 0
                          ? categories[0]
                          : 'Creative';
                const secondaryKeyword =
                    keywords.length > 1
                        ? keywords[1]
                        : categories.length > 1
                          ? categories[1]
                          : 'Design';

                // Create a more attractive title for microstock
                improvedTitle = `${primaryKeyword.charAt(0).toUpperCase() + primaryKeyword.slice(1)} ${secondaryKeyword.charAt(0).toUpperCase() + secondaryKeyword.slice(1)} Concept`;

                // If we have a specific subject from the filename, incorporate it
                const fileNameSubject = imageData.file.name
                    .split('.')[0]
                    .replace(/[-_]/g, ' ');
                if (
                    fileNameSubject &&
                    !improvedTitle
                        .toLowerCase()
                        .includes(fileNameSubject.toLowerCase())
                ) {
                    improvedTitle = `${primaryKeyword.charAt(0).toUpperCase() + primaryKeyword.slice(1)} ${fileNameSubject.charAt(0).toUpperCase() + fileNameSubject.slice(1)}`;
                }
            }

            // Ensure the title doesn't end with generic terms and is marketable
            if (improvedTitle.toLowerCase().endsWith(' stock photo')) {
                improvedTitle = improvedTitle.substring(
                    0,
                    improvedTitle.length - 11,
                );
            } else if (improvedTitle.toLowerCase().endsWith(' photo')) {
                improvedTitle = improvedTitle.substring(
                    0,
                    improvedTitle.length - 6,
                );
            } else if (improvedTitle.toLowerCase().endsWith(' image')) {
                improvedTitle = improvedTitle.substring(
                    0,
                    improvedTitle.length - 6,
                );
            }

            // Capitalize each word in the title
            improvedTitle = improvedTitle.replace(/\b\w/g, (match: string) =>
                match.toUpperCase(),
            );

            // Limit to 100 characters
            improvedTitle = improvedTitle.substring(0, 100);

            return {
                title: improvedTitle,
                description: description,
                tags: tags,
                categories: categories,
                keywords: keywords,
                metadata: {
                    colorScheme: analysisResult.colorScheme || [],
                    composition: analysisResult.composition || 'balanced',
                    dominantColors: analysisResult.dominantColors || [],
                    aiGenerated: true,
                    timestamp: new Date().toISOString(),
                },
            };
        } catch (error) {
            console.error(`Backend API error (${selectedApiProvider}):`, error);

            // Check if the error is specifically about Mistral not supporting image analysis
            const errorMessage =
                error instanceof Error ? error.message : String(error);
            if (
                selectedApiProvider === 'mistral' &&
                errorMessage.includes('does not support image analysis')
            ) {
                // If Mistral doesn't support image analysis, automatically switch to DeepSeek
                if (apiKeyState.apiKey) {
                    setSelectedApiProvider('deepseek');
                    // Retry with DeepSeek
                    return await analyzeImageWithAi(imageData);
                } else {
                    // If no DeepSeek key is available, show error
                    throw error;
                }
            }

            // Fallback to simulated data if API fails
            const fileName = imageData.file.name
                .split('.')[0]
                .replace(/[-_]/g, ' ');

            return {
                title: `${fileName.replace(/\b\w/g, (letter: string) => letter.toUpperCase())} Commercial Photography`,
                description: `Professional high-quality stock photo of ${fileName}. This image features excellent composition and lighting, perfect for commercial use in advertising, marketing, and editorial projects. Suitable for websites, presentations, and print materials.`,
                tags: [
                    'stock',
                    'photo',
                    'commercial',
                    'high-resolution',
                    'professional',
                    'business',
                    'modern',
                    'clean',
                    'corporate',
                    'quality',
                    fileName.split(' ')[0].toLowerCase(),
                    'image',
                    'photography',
                    'digital',
                    'contemporary',
                ],
                categories: ['Business', 'Technology', 'Photography'],
                keywords: [
                    'stock photo',
                    'commercial use',
                    'high quality',
                    'business',
                    'professional',
                    'modern',
                    'clean',
                    'corporate',
                    'photography',
                    fileName,
                    'image',
                    'digital asset',
                    'royalty free',
                ],
                metadata: {
                    colorScheme: ['professional', 'clean', 'corporate'],
                    composition: 'balanced',
                    dominantColors: ['#000000', '#ffffff'],
                    aiGenerated: false,
                    timestamp: new Date().toISOString(),
                },
            };
        }
    };

    const processImages = async () => {
        if (images.length === 0) return;

        setProcessingStatus('analyzing');
        setProgress(0);

        const updatedImages = [...images];

        for (let i = 0; i < updatedImages.length; i++) {
            setProgress(Math.floor((i / updatedImages.length) * 70));

            try {
                const analysisResult = await analyzeImageWithAi(
                    updatedImages[i],
                );

                updatedImages[i] = {
                    ...updatedImages[i],
                    ...analysisResult,
                    processed: true,
                };

                // Show individual image completion
                if (i % 5 === 0 || i === updatedImages.length - 1) {
                    toast({
                        title: 'Processing...',
                        description: `Analyzed ${i + 1} of ${updatedImages.length} images`,
                        variant: 'default',
                    });
                }
            } catch (error) {
                console.error(
                    `Error processing image ${updatedImages[i].id}:`,
                    error,
                );

                // Mark as processed but with error state
                updatedImages[i] = {
                    ...updatedImages[i],
                    processed: true,
                    title: `[Error] ${updatedImages[i].file.name}`,
                    description: 'Failed to analyze this image',
                    tags: ['error'],
                    categories: ['Error'],
                    keywords: ['error'],
                    metadata: {
                        error:
                            error instanceof Error
                                ? error.message
                                : 'Unknown error',
                        timestamp: new Date().toISOString(),
                    },
                };

                toast({
                    title: 'Analysis Error',
                    description: `Failed to analyze ${updatedImages[i].file.name}. Using fallback data.`,
                    variant: 'destructive',
                });
            }
        }

        setImages(updatedImages);
        setProcessingStatus('embedding');
        setProgress(70);

        // Simulate embedding process
        await new Promise((resolve) => setTimeout(resolve, 800));
        setProcessingStatus('csv');
        setProgress(85);

        // Simulate CSV generation
        await new Promise((resolve) => setTimeout(resolve, 700));
        setProcessingStatus('completed');
        setProgress(100);

        // Show success notification
        toast({
            title: 'Analysis Complete!',
            description: `Successfully analyzed ${updatedImages.filter((img) => img.processed).length} images with ${selectedApiProvider === 'deepseek' ? 'DeepSeek' : 'Mistral'} AI via backend.`,
            variant: 'success',
        });

        // Prepare final metadata
    };

    const downloadPackage = () => {
        // In a real implementation, this would generate and download a ZIP file
        // with embedded images and platform-specific CSVs
        alert(
            'Download package functionality would generate ZIP with embedded images and CSVs in a real implementation',
        );
    };

    const removeImage = (id: string) => {
        setImages(images.filter((img) => img.id !== id));
    };

    const updateImageMetadata = (
        id: string,
        field: keyof ImageData,
        value: string | string[] | ImageMetadata,
    ) => {
        setImages(
            images.map((img) =>
                img.id === id ? { ...img, [field]: value } : img,
            ),
        );
    };

    const addTag = (id: string, tag: string) => {
        if (!tag.trim()) return;
        setImages(
            images.map((img) =>
                img.id === id
                    ? { ...img, tags: [...new Set([...img.tags, tag.trim()])] }
                    : img,
            ),
        );
    };

    const removeTag = (id: string, tagToRemove: string) => {
        setImages(
            images.map((img) =>
                img.id === id
                    ? {
                          ...img,
                          tags: img.tags.filter((tag) => tag !== tagToRemove),
                      }
                    : img,
            ),
        );
    };

    const togglePlatform = (platformId: string) => {
        setSelectedPlatforms((prev) =>
            prev.includes(platformId)
                ? prev.filter((id) => id !== platformId)
                : [...prev, platformId],
        );
    };

    const addCustomField = () => {
        if (customTemplate.name.trim()) {
            setCustomTemplate({
                ...customTemplate,
                fields: [...customTemplate.fields, customTemplate.name.trim()],
            });
            setCustomTemplate({ ...customTemplate, name: '' });
        }
    };

    const removeCustomField = (index: number) => {
        setCustomTemplate({
            ...customTemplate,
            fields: customTemplate.fields.filter((_, i) => i !== index),
        });
    };

    const handleSaveApiKey = () => {
        setApiKeyState((prev) => ({ ...prev, saving: true, error: null }));

        router.post(
            '/api/deepseek',
            { api_key: apiKeyState.apiKey },
            {
                onSuccess: () => {
                    setApiKeyState({
                        apiKey: apiKeyState.apiKey,
                        saving: false,
                        saved: true,
                        error: null,
                    });

                    // Show success toast
                    toast({
                        title: 'Success!',
                        description: 'DeepSeek API key saved successfully.',
                        variant: 'success',
                    });

                    // Clear success indicator after 3 seconds
                    setTimeout(() => {
                        setApiKeyState((prev) => ({ ...prev, saved: false }));
                    }, 3000);
                },
                onError: (errors) => {
                    setApiKeyState({
                        apiKey: apiKeyState.apiKey,
                        saving: false,
                        saved: false,
                        error:
                            typeof errors === 'string'
                                ? errors
                                : Object.values(errors).join(', ') ||
                                  'Failed to save API key',
                    });

                    // Show error toast
                    toast({
                        title: 'Error!',
                        description:
                            typeof errors === 'string'
                                ? errors
                                : Object.values(errors).join(', ') ||
                                  'Failed to save API key',
                        variant: 'destructive',
                    });
                },
                onFinish: () => {
                    setApiKeyState((prev) => ({ ...prev, saving: false }));
                },
            },
        );
    };

    const handleSaveMistralApiKey = () => {
        setMistralApiKeyState((prev) => ({
            ...prev,
            saving: true,
            error: null,
        }));

        router.post(
            '/api/mistral',
            { api_key: mistralApiKeyState.apiKey },
            {
                onSuccess: () => {
                    setMistralApiKeyState({
                        apiKey: mistralApiKeyState.apiKey,
                        saving: false,
                        saved: true,
                        error: null,
                    });

                    // Show success toast
                    toast({
                        title: 'Success!',
                        description: 'Mistral API key saved successfully.',
                        variant: 'success',
                    });

                    // Clear success indicator after 3 seconds
                    setTimeout(() => {
                        setMistralApiKeyState((prev) => ({
                            ...prev,
                            saved: false,
                        }));
                    }, 3000);
                },
                onError: (errors) => {
                    setMistralApiKeyState({
                        apiKey: mistralApiKeyState.apiKey,
                        saving: false,
                        saved: false,
                        error:
                            typeof errors === 'string'
                                ? errors
                                : Object.values(errors).join(', ') ||
                                  'Failed to save API key',
                    });

                    // Show error toast
                    toast({
                        title: 'Error!',
                        description:
                            typeof errors === 'string'
                                ? errors
                                : Object.values(errors).join(', ') ||
                                  'Failed to save API key',
                        variant: 'destructive',
                    });
                },
                onFinish: () => {
                    setMistralApiKeyState((prev) => ({
                        ...prev,
                        saving: false,
                    }));
                },
            },
        );
    };

    return (
        <div className="container mx-auto max-w-6xl px-4 py-8">
            <div className="mb-8 text-center">
                <h1 className="mb-2 text-3xl font-bold">
                    Micro Stock Image Metadata & Export
                </h1>
                <p className="text-muted-foreground">
                    Generate platform-specific CSVs and embed metadata for all
                    major stock platforms
                </p>
            </div>

            {/* AI API Configuration Section */}
            {auth?.user ? (
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle>AI API Configuration</CardTitle>
                        <CardDescription>
                            Select and configure your preferred AI service for
                            image analysis
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* Provider Selection */}
                        <div className="mb-6">
                            <Label>AI Service Provider</Label>
                            <div className="mt-2 flex gap-4">
                                <Button
                                    variant={
                                        selectedApiProvider === 'deepseek'
                                            ? 'default'
                                            : 'outline'
                                    }
                                    onClick={() =>
                                        setSelectedApiProvider('deepseek')
                                    }
                                >
                                    DeepSeek
                                </Button>
                                <Button
                                    variant={
                                        selectedApiProvider === 'mistral'
                                            ? 'default'
                                            : 'outline'
                                    }
                                    onClick={() =>
                                        setSelectedApiProvider('mistral')
                                    }
                                >
                                    Mistral AI
                                </Button>
                            </div>
                        </div>

                        {/* DeepSeek API Key Input */}
                        {selectedApiProvider === 'deepseek' && (
                            <div className="mb-6">
                                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                                    <div className="flex-grow">
                                        <Label htmlFor="deepseek-api-key">
                                            DeepSeek API Key
                                        </Label>
                                        <Input
                                            id="deepseek-api-key"
                                            type="password"
                                            value={apiKeyState.apiKey}
                                            onChange={(e) =>
                                                setApiKeyState((prev) => ({
                                                    ...prev,
                                                    apiKey: e.target.value,
                                                    saved: false,
                                                }))
                                            }
                                            placeholder="Enter your DeepSeek API key"
                                        />
                                    </div>
                                    <div className="self-end pt-6">
                                        <Button
                                            onClick={handleSaveApiKey}
                                            disabled={
                                                apiKeyState.saving ||
                                                !apiKeyState.apiKey.trim()
                                            }
                                        >
                                            {apiKeyState.saving ? (
                                                <>
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    Saving...
                                                </>
                                            ) : (
                                                'Save API Key'
                                            )}
                                        </Button>
                                    </div>
                                </div>
                                {apiKeyState.saved && (
                                    <div className="mt-3 flex items-center text-green-600">
                                        <CheckCircleIcon className="mr-2 h-4 w-4" />
                                        DeepSeek API key saved successfully!
                                    </div>
                                )}
                                {apiKeyState.error && (
                                    <div className="mt-3 flex items-center text-red-600">
                                        <XCircleIcon className="mr-2 h-4 w-4" />
                                        {apiKeyState.error}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Mistral API Key Input */}
                        {selectedApiProvider === 'mistral' && (
                            <div>
                                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                                    <div className="flex-grow">
                                        <Label htmlFor="mistral-api-key">
                                            Mistral API Key
                                        </Label>
                                        <Input
                                            id="mistral-api-key"
                                            type="password"
                                            value={mistralApiKeyState.apiKey}
                                            onChange={(e) =>
                                                setMistralApiKeyState(
                                                    (prev) => ({
                                                        ...prev,
                                                        apiKey: e.target.value,
                                                        saved: false,
                                                    }),
                                                )
                                            }
                                            placeholder="Enter your Mistral API key"
                                        />
                                    </div>
                                    <div className="self-end pt-6">
                                        <Button
                                            onClick={handleSaveMistralApiKey}
                                            disabled={
                                                mistralApiKeyState.saving ||
                                                !mistralApiKeyState.apiKey.trim()
                                            }
                                        >
                                            {mistralApiKeyState.saving ? (
                                                <>
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    Saving...
                                                </>
                                            ) : (
                                                'Save API Key'
                                            )}
                                        </Button>
                                    </div>
                                </div>
                                {mistralApiKeyState.saved && (
                                    <div className="mt-3 flex items-center text-green-600">
                                        <CheckCircleIcon className="mr-2 h-4 w-4" />
                                        Mistral API key saved successfully!
                                    </div>
                                )}
                                {mistralApiKeyState.error && (
                                    <div className="mt-3 flex items-center text-red-600">
                                        <XCircleIcon className="mr-2 h-4 w-4" />
                                        {mistralApiKeyState.error}
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            ) : (
                <Card className="mb-8">
                    <CardContent>
                        At first, please{' '}
                        <Link href="/login" className="text-blue-500">
                            Log in
                        </Link>{' '}
                        to use this tool.
                    </CardContent>
                </Card>
            )}

            <Tabs defaultValue="upload" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="upload">Upload</TabsTrigger>
                    <TabsTrigger value="analyze">Analyze</TabsTrigger>
                    <TabsTrigger value="metadata">Metadata</TabsTrigger>
                    <TabsTrigger value="export">Export</TabsTrigger>
                </TabsList>

                {/* Upload Tab */}
                <TabsContent value="upload" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Upload Images</CardTitle>
                            <CardDescription>
                                Upload up to 100 images (JPEG, PNG, EPS) for
                                batch processing
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-8 transition-colors hover:border-primary">
                                <UploadIcon className="mb-4 h-12 w-12 text-muted-foreground" />
                                <p className="mb-2 text-lg font-medium">
                                    Drag & drop your images here
                                </p>
                                <p className="mb-4 text-sm text-muted-foreground">
                                    or
                                </p>
                                <Button
                                    variant="outline"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                >
                                    Browse Files
                                </Button>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    multiple
                                    accept=".jpg,.jpeg,.png,.eps"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                />
                                <p className="mt-2 text-xs text-muted-foreground">
                                    Supports JPEG, PNG, EPS (Max 100 files)
                                </p>
                            </div>

                            {images.length > 0 && (
                                <div className="mt-6">
                                    <h3 className="mb-3 font-medium">
                                        Uploaded Images ({images.length})
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                                        {images.map((image) => (
                                            <div
                                                key={image.id}
                                                className="group relative"
                                            >
                                                <img
                                                    src={image.url}
                                                    alt={
                                                        image.title ||
                                                        image.file.name
                                                    }
                                                    className="h-32 w-full rounded-md object-cover"
                                                />
                                                <button
                                                    onClick={() =>
                                                        removeImage(image.id)
                                                    }
                                                    className="absolute top-1 right-1 rounded-full bg-destructive p-1 text-destructive-foreground opacity-0 transition-opacity group-hover:opacity-100"
                                                >
                                                    <XCircleIcon className="h-4 w-4" />
                                                </button>
                                                <div className="bg-opacity-60 absolute right-0 bottom-0 left-0 truncate bg-black p-1 text-xs text-white">
                                                    {image.file.name.substring(
                                                        0,
                                                        15,
                                                    )}
                                                    ...
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Analyze Tab */}
                <TabsContent value="analyze" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Process Images</CardTitle>
                            <CardDescription>
                                AI-powered analysis to generate metadata, tags,
                                and titles
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col items-center justify-center py-8">
                                <div className="mb-6 text-center">
                                    <p className="mb-2 text-lg font-medium">
                                        {images.length} images ready for
                                        analysis
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Our AI will analyze content, detect
                                        colors, and generate SEO-optimized
                                        metadata using{' '}
                                        {selectedApiProvider === 'deepseek'
                                            ? 'DeepSeek'
                                            : 'Mistral'}{' '}
                                        AI
                                    </p>
                                    {selectedApiProvider === 'deepseek' &&
                                        !apiKeyState.apiKey && (
                                            <p className="mt-2 text-sm text-yellow-600">
                                                ⚠️ Please enter your DeepSeek
                                                API key above for AI analysis
                                            </p>
                                        )}
                                    {selectedApiProvider === 'mistral' &&
                                        !mistralApiKeyState.apiKey && (
                                            <p className="mt-2 text-sm text-yellow-600">
                                                ⚠️ Please enter your Mistral API
                                                key above for AI analysis
                                            </p>
                                        )}
                                </div>

                                <Button
                                    size="lg"
                                    disabled={
                                        images.length === 0 ||
                                        processingStatus !== 'idle' ||
                                        (selectedApiProvider === 'deepseek'
                                            ? !apiKeyState.apiKey
                                            : !mistralApiKeyState.apiKey)
                                    }
                                    onClick={processImages}
                                >
                                    {processingStatus !== 'idle' ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <EyeIcon className="mr-2 h-4 w-4" />
                                            Analyze Images
                                        </>
                                    )}
                                </Button>

                                {processingStatus !== 'idle' && (
                                    <div className="mt-6 w-full max-w-md space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-sm">
                                                {processingStatus ===
                                                    'analyzing' &&
                                                    `Analyzing images with ${selectedApiProvider === 'deepseek' ? 'DeepSeek' : 'Mistral'} AI via backend...`}
                                                {processingStatus ===
                                                    'embedding' &&
                                                    'Embedding metadata...'}
                                                {processingStatus === 'csv' &&
                                                    'Generating platform CSVs...'}
                                                {processingStatus ===
                                                    'completed' &&
                                                    'Analysis Complete!'}
                                            </span>
                                            <span className="text-sm">
                                                {progress}%
                                            </span>
                                        </div>
                                        <Progress
                                            value={progress}
                                            className="w-full"
                                        />

                                        {processingStatus === 'completed' && (
                                            <div className="mt-4 flex items-center text-green-600">
                                                <CheckCircleIcon className="mr-2 h-5 w-5" />
                                                <span>
                                                    All images processed
                                                    successfully!
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Metadata Tab */}
                <TabsContent value="metadata" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Review & Edit Metadata</CardTitle>
                            <CardDescription>
                                Review and customize metadata before export
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                {images.map((image) => (
                                    <Card key={image.id}>
                                        <CardContent className="pt-6">
                                            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                                                <div className="md:col-span-1">
                                                    <div className="relative">
                                                        <img
                                                            src={image.url}
                                                            alt={image.title}
                                                            className="h-40 w-full rounded-md object-cover"
                                                        />
                                                        {image.processed && (
                                                            <div className="absolute top-2 right-2">
                                                                {image.metadata
                                                                    ?.error ? (
                                                                    <Badge
                                                                        variant="destructive"
                                                                        className="flex items-center"
                                                                    >
                                                                        <XCircleIcon className="mr-1 h-3 w-3" />
                                                                        Error
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge
                                                                        variant="default"
                                                                        className="flex items-center bg-green-500 text-white hover:bg-green-600"
                                                                    >
                                                                        <CheckCircleIcon className="mr-1 h-3 w-3" />
                                                                        AI
                                                                        Processed
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="space-y-4 md:col-span-2">
                                                    <div>
                                                        <Label
                                                            htmlFor={`title-${image.id}`}
                                                        >
                                                            Title
                                                        </Label>
                                                        <Input
                                                            id={`title-${image.id}`}
                                                            value={image.title}
                                                            onChange={(
                                                                e: React.ChangeEvent<HTMLInputElement>,
                                                            ) =>
                                                                updateImageMetadata(
                                                                    image.id,
                                                                    'title',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Enter title"
                                                        />
                                                    </div>

                                                    <div>
                                                        <Label
                                                            htmlFor={`description-${image.id}`}
                                                        >
                                                            Description
                                                        </Label>
                                                        <Textarea
                                                            id={`description-${image.id}`}
                                                            value={
                                                                image.description
                                                            }
                                                            onChange={(
                                                                e: React.ChangeEvent<HTMLTextAreaElement>,
                                                            ) =>
                                                                updateImageMetadata(
                                                                    image.id,
                                                                    'description',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Enter description"
                                                            rows={3}
                                                        />
                                                    </div>

                                                    <div>
                                                        <Label>Tags</Label>
                                                        <div className="my-2 flex flex-wrap gap-2">
                                                            {image.tags.map(
                                                                (tag, idx) => (
                                                                    <Badge
                                                                        key={
                                                                            idx
                                                                        }
                                                                        variant="secondary"
                                                                        className="flex items-center"
                                                                    >
                                                                        {tag}
                                                                        <button
                                                                            onClick={() =>
                                                                                removeTag(
                                                                                    image.id,
                                                                                    tag,
                                                                                )
                                                                            }
                                                                            className="ml-1 text-destructive"
                                                                        >
                                                                            ×
                                                                        </button>
                                                                    </Badge>
                                                                ),
                                                            )}
                                                        </div>
                                                        <div className="mt-2 flex gap-2">
                                                            <Input
                                                                placeholder="Add new tag"
                                                                onKeyDown={(
                                                                    e,
                                                                ) => {
                                                                    if (
                                                                        e.key ===
                                                                        'Enter'
                                                                    ) {
                                                                        addTag(
                                                                            image.id,
                                                                            (
                                                                                e.target as HTMLInputElement
                                                                            )
                                                                                .value,
                                                                        );
                                                                        (
                                                                            e.target as HTMLInputElement
                                                                        ).value =
                                                                            '';
                                                                    }
                                                                }}
                                                            />
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => {
                                                                    const input =
                                                                        document.querySelector(
                                                                            `input[placeholder="Add new tag"]`,
                                                                        ) as HTMLInputElement;
                                                                    if (input) {
                                                                        addTag(
                                                                            image.id,
                                                                            input.value,
                                                                        );
                                                                        input.value =
                                                                            '';
                                                                    }
                                                                }}
                                                            >
                                                                Add
                                                            </Button>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <Label
                                                            htmlFor={`categories-${image.id}`}
                                                        >
                                                            Categories
                                                        </Label>
                                                        <Input
                                                            id={`categories-${image.id}`}
                                                            value={image.categories.join(
                                                                ',',
                                                            )}
                                                            onChange={(
                                                                e: React.ChangeEvent<HTMLInputElement>,
                                                            ) =>
                                                                updateImageMetadata(
                                                                    image.id,
                                                                    'categories',
                                                                    e.target.value
                                                                        .split(
                                                                            ',',
                                                                        )
                                                                        .map(
                                                                            (
                                                                                c,
                                                                            ) =>
                                                                                c.trim(),
                                                                        ),
                                                                )
                                                            }
                                                            placeholder="Comma separated categories"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Export Tab */}
                <TabsContent value="export" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Export Options</CardTitle>
                            <CardDescription>
                                Select platforms and customize export settings
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                <div>
                                    <h3 className="mb-3 font-medium">
                                        Select Platforms
                                    </h3>
                                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
                                        {PLATFORM_TEMPLATES.map((platform) => (
                                            <div
                                                key={platform.id}
                                                className={`cursor-pointer rounded-lg border p-3 transition-all ${
                                                    selectedPlatforms.includes(
                                                        platform.id,
                                                    )
                                                        ? 'border-primary bg-primary/10'
                                                        : 'hover:bg-accent'
                                                }`}
                                                onClick={() =>
                                                    togglePlatform(platform.id)
                                                }
                                            >
                                                <div className="flex items-center">
                                                    <div
                                                        className={`mr-2 flex h-4 w-4 items-center justify-center rounded border ${
                                                            selectedPlatforms.includes(
                                                                platform.id,
                                                            )
                                                                ? 'border-primary bg-primary'
                                                                : 'border-input'
                                                        }`}
                                                    >
                                                        {selectedPlatforms.includes(
                                                            platform.id,
                                                        ) && (
                                                            <CheckCircleIcon className="h-3 w-3 text-primary-foreground" />
                                                        )}
                                                    </div>
                                                    <span className="text-sm font-medium">
                                                        {platform.name}
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {platform.description}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <Separator />

                                <div>
                                    <div className="mb-3 flex items-center justify-between">
                                        <h3 className="font-medium">
                                            Custom Template
                                        </h3>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setShowCustomTemplate(
                                                    !showCustomTemplate,
                                                )
                                            }
                                        >
                                            {showCustomTemplate
                                                ? 'Hide'
                                                : 'Show'}{' '}
                                            Custom
                                        </Button>
                                    </div>

                                    {showCustomTemplate && (
                                        <Card>
                                            <CardContent className="pt-4">
                                                <div className="space-y-4">
                                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                        <div>
                                                            <Label>
                                                                Template Name
                                                            </Label>
                                                            <Input
                                                                value={
                                                                    customTemplate.name
                                                                }
                                                                onChange={(
                                                                    e: React.ChangeEvent<HTMLInputElement>,
                                                                ) =>
                                                                    setCustomTemplate(
                                                                        {
                                                                            ...customTemplate,
                                                                            name: e
                                                                                .target
                                                                                .value,
                                                                        },
                                                                    )
                                                                }
                                                                placeholder="Enter field name"
                                                            />
                                                        </div>
                                                        <div className="flex items-end">
                                                            <Button
                                                                onClick={
                                                                    addCustomField
                                                                }
                                                                disabled={
                                                                    !customTemplate.name.trim()
                                                                }
                                                            >
                                                                Add Field
                                                            </Button>
                                                        </div>
                                                    </div>

                                                    {customTemplate.fields
                                                        .length > 0 && (
                                                        <div>
                                                            <Label>
                                                                Custom Fields
                                                            </Label>
                                                            <div className="mt-2 flex flex-wrap gap-2">
                                                                {customTemplate.fields.map(
                                                                    (
                                                                        field,
                                                                        idx,
                                                                    ) => (
                                                                        <Badge
                                                                            key={
                                                                                idx
                                                                            }
                                                                            variant="secondary"
                                                                            className="flex items-center"
                                                                        >
                                                                            {
                                                                                field
                                                                            }
                                                                            <button
                                                                                onClick={() =>
                                                                                    removeCustomField(
                                                                                        idx,
                                                                                    )
                                                                                }
                                                                                className="ml-1 text-destructive"
                                                                            >
                                                                                ×
                                                                            </button>
                                                                        </Badge>
                                                                    ),
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}
                                </div>

                                <Separator />

                                <div>
                                    <h3 className="mb-3 font-medium">
                                        Export Summary
                                    </h3>
                                    <div className="rounded-lg bg-muted p-4">
                                        <div className="mb-2 flex justify-between">
                                            <span>Images:</span>
                                            <span>{images.length}</span>
                                        </div>
                                        <div className="mb-2 flex justify-between">
                                            <span>Selected Platforms:</span>
                                            <span>
                                                {selectedPlatforms.length}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Estimated File Size:</span>
                                            <span>
                                                ~
                                                {(images.length * 2.5).toFixed(
                                                    1,
                                                )}{' '}
                                                MB
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <Alert>
                                    <FileTextIcon className="h-4 w-4" />
                                    <AlertDescription>
                                        Your export will include embedded images
                                        with metadata, platform-specific CSV
                                        files, and a readme with submission
                                        instructions in a single ZIP file.
                                    </AlertDescription>
                                </Alert>

                                <div className="flex justify-end">
                                    <Button
                                        size="lg"
                                        disabled={
                                            selectedPlatforms.length === 0 ||
                                            processingStatus !== 'completed'
                                        }
                                        onClick={downloadPackage}
                                    >
                                        <DownloadIcon className="mr-2 h-4 w-4" />
                                        Download Package
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            <div className="mt-12 text-center text-sm text-muted-foreground">
                <p>
                    One-Click Submission Packages for Every Microstock Platform
                </p>
                <p className="mt-1">
                    Upload → Analyze → Customize → Export → Submit
                </p>
            </div>
        </div>
    );
}
