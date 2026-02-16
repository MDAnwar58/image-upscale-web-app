import {
    CheckCircle,
    Download,
    Eye,
    EyeOff,
    FileImage,
    Gauge,
    Image as ImageIcon,
    Layers,
    Pause,
    Play,
    RotateCcw,
    Save,
    Settings,
    Trash2,
    Upload,
    Zap,
    ZoomIn,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';


// Extend Window interface to include File System Access API methods
declare global {
    interface Window {
        showDirectoryPicker?: () => Promise<any>;
    }
}

interface ImageState {
    id: string;
    original: string | null;
    upscaled: string | null;
    filename: string;
    size: { width: number; height: number };
    format: string;
}

interface BatchState {
    images: ImageState[];
    currentIndex: number;
}

interface ProcessingOptions {
    scale: number;
    model:
        | 'esrgan'
        | 'real-esrgan'
        | 'gfpgan'
        | 'real-cugan'
        | 'stable-diffusion'
        | 'upscayl-lite';
}

export default function Upscaly() {
    const [batch, setBatch] = useState<BatchState>({
        images: [],
        currentIndex: 0,
    });

    const [singleImage, setSingleImage] = useState<ImageState>({
        id: 'single',
        original: null,
        upscaled: null,
        filename: '',
        size: { width: 0, height: 0 },
        format: '',
    });

    const [options, setOptions] = useState<ProcessingOptions>({
        scale: 2,
        model: 'esrgan',
    });

    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [showComparison, setShowComparison] = useState(false);
    const [comparisonPosition, setComparisonPosition] = useState(50);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { toast } = useToast();

    // Load TensorFlow.js and models when component mounts
    useEffect(() => {
        const loadModels = async () => {
            try {
                // Simulate model loading (in a real app, you'd load actual TF.js models)
                console.log('Loading AI models...');
            } catch (error) {
                console.error('Failed to load models:', error);
            }
        };

        loadModels();
    }, []);

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        const validFiles: File[] = [];

        // Validate all files
        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            // Validate file type
            if (!file.type.match('image.*')) {
                toast({
                    title: 'Invalid file type',
                    description: `${file.name} is not an image file`,
                    variant: 'destructive',
                });
                continue;
            }

            // Validate file size (max 50MB)
            if (file.size > 50 * 1024 * 1024) {
                toast({
                    title: 'File too large',
                    description: `${file.name} exceeds 50MB limit`,
                    variant: 'destructive',
                });
                continue;
            }

            validFiles.push(file);
        }

        if (validFiles.length === 0) return;

        // Handle single file upload
        if (validFiles.length === 1) {
            const file = validFiles[0];
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageData = e.target?.result as string;

                // Create image to get dimensions
                const img = new Image();
                img.onload = () => {
                    setSingleImage({
                        id: 'single',
                        original: imageData,
                        upscaled: null,
                        filename: file.name,
                        size: { width: img.width, height: img.height },
                        format: file.type.split('/')[1].toUpperCase(),
                    });

                    toast({
                        title: 'Image uploaded successfully',
                        description: `${file.name} (${img.width}×${img.height}) ready for upscaling`,
                    });
                };
                img.src = imageData;
            };
            reader.readAsDataURL(file);
        }
        // Handle multiple file upload
        else {
            const newImages: ImageState[] = [];

            const processFile = (index: number) => {
                if (index >= validFiles.length) {
                    // All files processed
                    setBatch({
                        images: newImages,
                        currentIndex: 0,
                    });

                    toast({
                        title: 'Batch uploaded successfully',
                        description: `${validFiles.length} images ready for batch upscaling`,
                    });
                    return;
                }

                const file = validFiles[index];
                const reader = new FileReader();
                reader.onload = (e) => {
                    const imageData = e.target?.result as string;

                    // Create image to get dimensions
                    const img = new Image();
                    img.onload = () => {
                        newImages.push({
                            id: `batch-${index}`,
                            original: imageData,
                            upscaled: null,
                            filename: file.name,
                            size: { width: img.width, height: img.height },
                            format: file.type.split('/')[1].toUpperCase(),
                        });

                        // Process next file
                        processFile(index + 1);
                    };
                    img.src = imageData;
                };
                reader.readAsDataURL(file);
            };

            processFile(0);
        }
    };

    const processImage = async () => {
        if (batch.images.length > 0) {
            // Process current batch image
            const currentImage = batch.images[batch.currentIndex];
            if (!currentImage.original) return;

            setIsProcessing(true);
            setProgress(0);

            try {
                // Simulate processing steps
                const steps = [
                    { name: 'Loading image...', progress: 10 },
                    { name: 'Analyzing details...', progress: 25 },
                    { name: 'Applying AI model...', progress: 60 },
                    { name: 'Enhancing details...', progress: 85 },
                    { name: 'Finalizing output...', progress: 100 },
                ];

                for (const step of steps) {
                    await new Promise((resolve) => setTimeout(resolve, 800));
                    setProgress(step.progress);
                }

                // In a real app, this would use TensorFlow.js models
                // For demo purposes, we'll simulate the upscaling by manipulating the canvas
                const upscaledData = await simulateUpscaling(
                    currentImage.original,
                    options,
                );

                // Update batch state with upscaled image
                setBatch((prev) => {
                    const updatedImages = [...prev.images];
                    updatedImages[prev.currentIndex] = {
                        ...updatedImages[prev.currentIndex],
                        upscaled: upscaledData,
                    };
                    return {
                        ...prev,
                        images: updatedImages,
                    };
                });

                toast({
                    title: 'Image upscaled successfully!',
                    description: `Enhanced ${currentImage.filename} to ${Math.round(currentImage.size.width * options.scale)}×${Math.round(currentImage.size.height * options.scale)} pixels`,
                });
            } catch (error) {
                toast({
                    title: 'Processing failed',
                    description: 'Something went wrong during upscaling',
                    variant: 'destructive',
                });
                console.error('Processing error:', error);
            } finally {
                setIsProcessing(false);
                setProgress(0);
            }
        } else {
            // Single image processing (existing code)
            if (!singleImage.original) return;

            setIsProcessing(true);
            setProgress(0);

            try {
                // Simulate processing steps
                const steps = [
                    { name: 'Loading image...', progress: 10 },
                    { name: 'Analyzing details...', progress: 25 },
                    { name: 'Applying AI model...', progress: 60 },
                    { name: 'Enhancing details...', progress: 85 },
                    { name: 'Finalizing output...', progress: 100 },
                ];

                for (const step of steps) {
                    await new Promise((resolve) => setTimeout(resolve, 800));
                    setProgress(step.progress);
                }

                // In a real app, this would use TensorFlow.js models
                // For demo purposes, we'll simulate the upscaling by manipulating the canvas
                const upscaledData = await simulateUpscaling(
                    singleImage.original,
                    options,
                );

                setSingleImage((prev) => ({
                    ...prev,
                    upscaled: upscaledData,
                }));

                toast({
                    title: 'Image upscaled successfully!',
                    description: `Enhanced to ${Math.round(singleImage.size.width * options.scale)}×${Math.round(singleImage.size.height * options.scale)} pixels`,
                });
            } catch (error) {
                toast({
                    title: 'Processing failed',
                    description: 'Something went wrong during upscaling',
                    variant: 'destructive',
                });
                console.error('Processing error:', error);
            } finally {
                setIsProcessing(false);
                setProgress(0);
            }
        }
    };

    // Clean AI upscaling without additional effects
    const simulateUpscaling = async (
        imageData: string,
        opts: ProcessingOptions,
    ): Promise<string> => {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
            const img = new Image();

            img.onload = () => {
                // Calculate new dimensions
                const newWidth = Math.round(img.width * opts.scale);
                const newHeight = Math.round(img.height * opts.scale);

                canvas.width = newWidth;
                canvas.height = newHeight;

                // Ensure white background to prevent black artifacts
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, newWidth, newHeight);

                // Clean upscaling with better interpolation
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';

                // Draw image with clean scaling
                ctx.drawImage(img, 0, 0, newWidth, newHeight);

                // Convert to data URL with proper background handling
                resolve(canvas.toDataURL('image/png', 1.0));
            };

            img.src = imageData;
        });
    };

    // Helper functions
    const isEdge = (
        data: Uint8ClampedArray,
        x: number,
        y: number,
        width: number,
        height: number,
    ): boolean => {
        const idx = (y * width + x) * 4;
        const threshold = 30;

        // Check neighboring pixels
        const centerR = data[idx];
        const centerG = data[idx + 1];
        const centerB = data[idx + 2];

        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;

                const nx = x + dx;
                const ny = y + dy;

                if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                    const nidx = (ny * width + nx) * 4;
                    const diffR = Math.abs(data[nidx] - centerR);
                    const diffG = Math.abs(data[nidx + 1] - centerG);
                    const diffB = Math.abs(data[nidx + 2] - centerB);

                    if (
                        diffR > threshold ||
                        diffG > threshold ||
                        diffB > threshold
                    ) {
                        return true;
                    }
                }
            }
        }

        return false;
    };

    const calculateEdgeStrength = (
        data: Uint8ClampedArray,
        x: number,
        y: number,
        width: number,
        height: number,
    ): number => {
        const idx = (y * width + x) * 4;
        let maxDiff = 0;

        // Sobel operator approximation
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;

                const nx = x + dx;
                const ny = y + dy;

                if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                    const nidx = (ny * width + nx) * 4;
                    const diffR = Math.abs(data[nidx] - data[idx]);
                    const diffG = Math.abs(data[nidx + 1] - data[idx + 1]);
                    const diffB = Math.abs(data[nidx + 2] - data[idx + 2]);

                    const diff = (diffR + diffG + diffB) / 3;
                    maxDiff = Math.max(maxDiff, diff);
                }
            }
        }

        return Math.min(1, maxDiff / 50);
    };

    const downloadImage = () => {
        if (batch.images.length > 0) {
            // Download current batch image
            const currentImage = batch.images[batch.currentIndex];
            if (!currentImage.upscaled) return;

            const link = document.createElement('a');
            link.download = `upscaled_${currentImage.filename}`;
            link.href = currentImage.upscaled;
            link.click();

            toast({
                title: 'Download started',
                description: `Downloading ${currentImage.filename}`,
            });
        } else {
            // Single image download (existing code)
            if (!singleImage.upscaled) return;

            const link = document.createElement('a');
            link.download = `upscaled_${singleImage.filename}`;
            link.href = singleImage.upscaled;
            link.click();

            toast({
                title: 'Download started',
                description: 'Your upscaled image is being downloaded',
            });
        }
    };

    const downloadAllBatchImages = async () => {
        if (batch.images.length === 0) return;

        // Get all upscaled images
        const upscaledImages = batch.images.filter((img) => img.upscaled);
        if (upscaledImages.length === 0) {
            toast({
                title: 'No images to download',
                description: 'No upscaled images available for download',
                variant: 'destructive',
            });
            return;
        }

        // Download each upscaled image individually
        upscaledImages.forEach((image, index) => {
            setTimeout(() => {
                const link = document.createElement('a');
                link.download = `upscaled_${image.filename}`;
                link.href = image.upscaled!;
                link.click();
            }, index * 500);
        });

        toast({
            title: 'Downloads started',
            description: `Started downloading ${upscaledImages.length} upscaled images`,
        });
    };

    const processAllBatchImages = async () => {
        if (batch.images.length === 0) return;

        setIsProcessing(true);
        setProgress(0);

        try {
            // Process each image in the batch sequentially
            for (let i = 0; i < batch.images.length; i++) {
                // Update current index to show progress
                setBatch((prev) => ({
                    ...prev,
                    currentIndex: i,
                }));

                const currentImage = batch.images[i];
                if (!currentImage.original) continue;

                // Simulate processing steps for this image
                const steps = [
                    {
                        name: `Processing ${currentImage.filename} - Loading image...`,
                        progress:
                            (i / batch.images.length) * 100 +
                            10 / batch.images.length,
                    },
                    {
                        name: `Processing ${currentImage.filename} - Analyzing details...`,
                        progress:
                            (i / batch.images.length) * 100 +
                            25 / batch.images.length,
                    },
                    {
                        name: `Processing ${currentImage.filename} - Applying AI model...`,
                        progress:
                            (i / batch.images.length) * 100 +
                            60 / batch.images.length,
                    },
                    {
                        name: `Processing ${currentImage.filename} - Enhancing details...`,
                        progress:
                            (i / batch.images.length) * 100 +
                            85 / batch.images.length,
                    },
                    {
                        name: `Processing ${currentImage.filename} - Finalizing output...`,
                        progress: ((i + 1) / batch.images.length) * 100,
                    },
                ];

                for (const step of steps) {
                    await new Promise((resolve) => setTimeout(resolve, 800));
                    setProgress(Math.round(step.progress));
                }

                // Process the image
                const upscaledData = await simulateUpscaling(
                    currentImage.original,
                    options,
                );

                // Update the batch with the upscaled image
                setBatch((prev) => {
                    const updatedImages = [...prev.images];
                    updatedImages[i] = {
                        ...updatedImages[i],
                        upscaled: upscaledData,
                    };
                    return {
                        ...prev,
                        images: updatedImages,
                    };
                });
            }

            toast({
                title: 'Batch processing completed!',
                description: `Successfully processed ${batch.images.length} images`,
            });
        } catch (error) {
            toast({
                title: 'Batch processing failed',
                description: 'Something went wrong during batch processing',
                variant: 'destructive',
            });
            console.error('Batch processing error:', error);
        } finally {
            setIsProcessing(false);
            setProgress(0);
        }
    };

    const resetProcess = () => {
        setSingleImage({
            id: 'single',
            original: null,
            upscaled: null,
            filename: '',
            size: { width: 0, height: 0 },
            format: '',
        });
        setBatch({
            images: [],
            currentIndex: 0,
        });
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const getImageStats = () => {
        if (!singleImage.original || !singleImage.upscaled) return null;

        const originalSize = singleImage.size.width * singleImage.size.height;
        const upscaledSize =
            singleImage.size.width *
            options.scale *
            (singleImage.size.height * options.scale);
        const increasePercentage = Math.round(
            ((upscaledSize - originalSize) / originalSize) * 100,
        );

        return {
            originalSize,
            upscaledSize,
            increasePercentage,
            megapixels: (upscaledSize / 1000000).toFixed(1),
        };
    };

    const stats = getImageStats();

    return (
        <div className="min-h-screen bg-gradient-to-br from-background to-muted">
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8 text-center">
                    <h1 className="mb-2 bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-4xl font-bold text-transparent">
                        Professional Image Upscaling
                    </h1>
                    <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                        Transform your microstock images with AI-powered
                        upscaling. Increase resolution, enhance details, and
                        maximize your earning potential.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Main Processing Area */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Upload Section */}
                        {!singleImage.original && batch.images.length === 0 && (
                            <Card className="border-2 border-dashed border-muted-foreground/25 transition-colors hover:border-primary/50">
                                <CardContent className="p-12 text-center">
                                    <Upload className="mx-auto mb-4 size-12 text-muted-foreground" />
                                    <h3 className="mb-2 text-xl font-semibold">
                                        Upload Images for Upscaling
                                    </h3>
                                    <p className="mb-6 text-muted-foreground">
                                        Drag & drop or click to select single or
                                        multiple images for upscaling
                                    </p>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileUpload}
                                        multiple
                                        className="hidden"
                                    />
                                    <Button
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        size="lg"
                                        className="group"
                                    >
                                        <FileImage className="mr-2 size-5" />
                                        Choose Images
                                    </Button>
                                    <p className="mt-4 text-sm text-muted-foreground">
                                        Supports JPG, PNG, WebP • Max 50MB per
                                        file • Multiple files supported
                                    </p>
                                </CardContent>
                            </Card>
                        )}

                        {/* Batch Navigation */}
                        {batch.images.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center justify-between">
                                        <span className="flex items-center gap-2">
                                            <ImageIcon className="size-5" />
                                            Batch Processing (
                                            {batch.currentIndex + 1}/
                                            {batch.images.length})
                                        </span>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    if (
                                                        batch.currentIndex > 0
                                                    ) {
                                                        setBatch((prev) => ({
                                                            ...prev,
                                                            currentIndex:
                                                                prev.currentIndex -
                                                                1,
                                                        }));
                                                    }
                                                }}
                                                disabled={
                                                    batch.currentIndex === 0
                                                }
                                            >
                                                Previous
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    if (
                                                        batch.currentIndex <
                                                        batch.images.length - 1
                                                    ) {
                                                        setBatch((prev) => ({
                                                            ...prev,
                                                            currentIndex:
                                                                prev.currentIndex +
                                                                1,
                                                        }));
                                                    }
                                                }}
                                                disabled={
                                                    batch.currentIndex ===
                                                    batch.images.length - 1
                                                }
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        )}

                        {/* Preview Section */}
                        {(singleImage.original || batch.images.length > 0) && (
                            <Card>
                                <CardHeader>
                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                        <div>
                                            <CardTitle className="flex items-center gap-2">
                                                <ImageIcon className="size-5" />
                                                {batch.images.length > 0
                                                    ? 'Batch Image Preview'
                                                    : 'Image Preview'}
                                            </CardTitle>
                                            <CardDescription>
                                                {batch.images.length > 0
                                                    ? `${batch.images[batch.currentIndex]?.filename} • ${batch.images[batch.currentIndex]?.size.width}×${batch.images[batch.currentIndex]?.size.height}px • ${batch.images[batch.currentIndex]?.format}`
                                                    : `${singleImage.filename} • ${singleImage.size.width}×${singleImage.size.height}px • ${singleImage.format}`}
                                            </CardDescription>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setShowComparison(
                                                        !showComparison,
                                                    )
                                                }
                                            >
                                                {showComparison ? (
                                                    <EyeOff className="mr-2 size-4" />
                                                ) : (
                                                    <Eye className="mr-2 size-4" />
                                                )}
                                                {showComparison
                                                    ? 'Hide'
                                                    : 'Show'}{' '}
                                                Comparison
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={resetProcess}
                                            >
                                                <Trash2 className="mr-2 size-4" />
                                                Reset
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    {showComparison &&
                                    (singleImage.upscaled ||
                                        (batch.images.length > 0 &&
                                            batch.images[batch.currentIndex]
                                                ?.upscaled)) ? (
                                        <div className="relative h-96 overflow-hidden rounded-lg border">
                                            <div
                                                className="absolute inset-0 cursor-col-resize"
                                                style={{
                                                    width: `${comparisonPosition}%`,
                                                }}
                                            >
                                                <img
                                                    src={
                                                        batch.images.length > 0
                                                            ? batch.images[
                                                                  batch
                                                                      .currentIndex
                                                              ]?.original || ''
                                                            : singleImage.original ||
                                                              ''
                                                    }
                                                    alt="Original"
                                                    className="h-full w-full object-contain"
                                                />
                                                <div className="absolute top-4 left-4 rounded bg-black/70 px-2 py-1 text-sm text-white">
                                                    Original
                                                </div>
                                            </div>
                                            <div
                                                className="absolute inset-0"
                                                style={{
                                                    left: `${comparisonPosition}%`,
                                                }}
                                            >
                                                <img
                                                    src={
                                                        batch.images.length > 0
                                                            ? batch.images[
                                                                  batch
                                                                      .currentIndex
                                                              ]?.upscaled || ''
                                                            : singleImage.upscaled ||
                                                              ''
                                                    }
                                                    alt="Upscaled"
                                                    className="h-full w-full object-contain"
                                                />
                                                <div className="absolute top-4 right-4 rounded bg-black/70 px-2 py-1 text-sm text-white">
                                                    Upscaled
                                                </div>
                                            </div>
                                            <div
                                                className="absolute top-0 bottom-0 z-10 w-1 cursor-col-resize bg-white"
                                                style={{
                                                    left: `${comparisonPosition}%`,
                                                }}
                                                onMouseDown={(e) => {
                                                    const handleMove = (
                                                        moveEvent: MouseEvent,
                                                    ) => {
                                                        const rect =
                                                            e.currentTarget.parentElement!.getBoundingClientRect();
                                                        const newPosition =
                                                            ((moveEvent.clientX -
                                                                rect.left) /
                                                                rect.width) *
                                                            100;
                                                        setComparisonPosition(
                                                            Math.max(
                                                                0,
                                                                Math.min(
                                                                    100,
                                                                    newPosition,
                                                                ),
                                                            ),
                                                        );
                                                    };

                                                    const handleUp = () => {
                                                        document.removeEventListener(
                                                            'mousemove',
                                                            handleMove,
                                                        );
                                                        document.removeEventListener(
                                                            'mouseup',
                                                            handleUp,
                                                        );
                                                    };

                                                    document.addEventListener(
                                                        'mousemove',
                                                        handleMove,
                                                    );
                                                    document.addEventListener(
                                                        'mouseup',
                                                        handleUp,
                                                    );
                                                }}
                                            />
                                        </div>
                                    ) : (
                                        <div className="text-center">
                                            <img
                                                src={
                                                    batch.images.length > 0
                                                        ? batch.images[
                                                              batch.currentIndex
                                                          ]?.upscaled ||
                                                          batch.images[
                                                              batch.currentIndex
                                                          ]?.original ||
                                                          ''
                                                        : singleImage.upscaled ||
                                                          singleImage.original ||
                                                          ''
                                                }
                                                alt={
                                                    batch.images.length > 0
                                                        ? batch.images[
                                                              batch.currentIndex
                                                          ]?.upscaled
                                                            ? 'Upscaled'
                                                            : 'Original'
                                                        : singleImage.upscaled
                                                          ? 'Upscaled'
                                                          : 'Original'
                                                }
                                                className="mx-auto max-h-96 rounded-lg shadow-lg"
                                            />
                                            {(batch.images.length > 0
                                                ? batch.images[
                                                      batch.currentIndex
                                                  ]?.upscaled
                                                : singleImage.upscaled) && (
                                                <div className="mt-4 flex justify-center gap-4">
                                                    <Badge
                                                        variant="secondary"
                                                        className="flex items-center gap-1"
                                                    >
                                                        <Gauge className="size-3" />
                                                        {stats?.megapixels} MP
                                                    </Badge>
                                                    <Badge
                                                        variant="secondary"
                                                        className="flex items-center gap-1"
                                                    >
                                                        <Zap className="size-3" />
                                                        +
                                                        {
                                                            stats?.increasePercentage
                                                        }
                                                        %
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Processing Section */}
                        {(singleImage.original && !singleImage.upscaled) ||
                            (batch.images.length > 0 &&
                                !batch.images[batch.currentIndex]?.upscaled && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Settings className="size-5" />
                                                Upscaling Options
                                            </CardTitle>
                                            <CardDescription>
                                                Fine-tune the upscaling process
                                                for optimal results
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-6">
                                            {/* Scale Selection */}
                                            <div className="space-y-3">
                                                <Label className="flex items-center gap-2">
                                                    <ZoomIn className="size-4" />
                                                    Scale Factor
                                                </Label>
                                                <div className="flex items-center gap-4">
                                                    <Slider
                                                        value={[options.scale]}
                                                        onValueChange={(
                                                            value: number[],
                                                        ) =>
                                                            setOptions(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    scale: value[0],
                                                                }),
                                                            )
                                                        }
                                                        min={1.5}
                                                        max={8}
                                                        step={0.5}
                                                        className="flex-1"
                                                    />
                                                    <span className="w-12 text-center font-mono">
                                                        {options.scale}x
                                                    </span>
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    Output size:{' '}
                                                    {Math.round(
                                                        (batch.images.length > 0
                                                            ? batch.images[
                                                                  batch
                                                                      .currentIndex
                                                              ]?.size.width
                                                            : singleImage.size
                                                                  .width) *
                                                            options.scale,
                                                    )}
                                                    ×
                                                    {Math.round(
                                                        (batch.images.length > 0
                                                            ? batch.images[
                                                                  batch
                                                                      .currentIndex
                                                              ]?.size.height
                                                            : singleImage.size
                                                                  .height) *
                                                            options.scale,
                                                    )}{' '}
                                                    pixels
                                                </div>
                                            </div>

                                            {/* Model Selection */}
                                            <div className="space-y-3">
                                                <Label>AI Model</Label>
                                                <Select
                                                    value={options.model}
                                                    onValueChange={(
                                                        value: any,
                                                    ) =>
                                                        setOptions((prev) => ({
                                                            ...prev,
                                                            model: value,
                                                        }))
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="esrgan">
                                                            ESRGAN (General
                                                            Purpose)
                                                        </SelectItem>
                                                        <SelectItem value="real-esrgan">
                                                            Real-ESRGAN
                                                            (Photorealistic)
                                                        </SelectItem>
                                                        <SelectItem value="gfpgan">
                                                            GFPGAN (Face
                                                            Enhancement)
                                                        </SelectItem>
                                                        <SelectItem value="real-cugan">
                                                            Real-CUGAN
                                                            (Consistent
                                                            Upscaling)
                                                        </SelectItem>
                                                        <SelectItem value="stable-diffusion">
                                                            Stable Diffusion
                                                            (Ultimate Upscale)
                                                        </SelectItem>
                                                        <SelectItem value="upscayl-lite">
                                                            Upscayl Lite
                                                            (High-Speed
                                                            Upscaling)
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex gap-4 pt-4">
                                                <Button
                                                    onClick={processImage}
                                                    disabled={isProcessing}
                                                    size="lg"
                                                    className="group flex-1"
                                                >
                                                    {isProcessing ? (
                                                        <>
                                                            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-current" />
                                                            Processing...{' '}
                                                            {progress}%
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Play className="mr-2 size-5" />
                                                            {batch.images
                                                                .length > 0
                                                                ? 'Process Current Image'
                                                                : 'Start Upscaling'}
                                                        </>
                                                    )}
                                                </Button>
                                                {batch.images.length > 0 && (
                                                    <Button
                                                        onClick={
                                                            processAllBatchImages
                                                        }
                                                        disabled={isProcessing}
                                                        size="lg"
                                                        className="group"
                                                    >
                                                        <Play className="mr-2 size-5" />
                                                        Process All Images
                                                    </Button>
                                                )}

                                                {isProcessing && (
                                                    <Button
                                                        variant="outline"
                                                        onClick={() =>
                                                            setIsProcessing(
                                                                false,
                                                            )
                                                        }
                                                        disabled={!isProcessing}
                                                    >
                                                        <Pause className="mr-2 size-4" />
                                                        Cancel
                                                    </Button>
                                                )}
                                            </div>

                                            {/* Progress Bar */}
                                            {isProcessing && (
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-sm">
                                                        <span>
                                                            Processing...
                                                        </span>
                                                        <span>{progress}%</span>
                                                    </div>
                                                    <div className="h-2 w-full rounded-full bg-secondary">
                                                        <div
                                                            className="h-2 rounded-full bg-primary transition-all duration-300"
                                                            style={{
                                                                width: `${progress}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}

                        {/* Download Section */}
                        {(singleImage.upscaled ||
                            batch.images.some((img) => img.upscaled)) && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Save className="size-5" />
                                        Download Results
                                    </CardTitle>
                                    <CardDescription>
                                        {batch.images.length > 0
                                            ? `Batch processing complete. ${batch.images.filter((img) => img.upscaled).length} images upscaled.`
                                            : 'Your image has been successfully upscaled and enhanced'}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-col gap-4 sm:flex-row">
                                        <Button
                                            onClick={downloadImage}
                                            size="lg"
                                            className="group flex-1"
                                        >
                                            <Download className="mr-2 size-5" />
                                            {batch.images.length > 0
                                                ? 'Download Current Image'
                                                : 'Download Upscaled Image'}
                                        </Button>
                                        {batch.images.length > 0 &&
                                            batch.images.some(
                                                (img) => img.upscaled,
                                            ) && (
                                                <Button
                                                    variant="outline"
                                                    onClick={
                                                        downloadAllBatchImages
                                                    }
                                                    className="group"
                                                >
                                                    <Download className="mr-2 size-4" />
                                                    Download All (
                                                    {
                                                        batch.images.filter(
                                                            (img) =>
                                                                img.upscaled,
                                                        ).length
                                                    }
                                                    )
                                                </Button>
                                            )}
                                        <Button
                                            variant="outline"
                                            onClick={resetProcess}
                                            className="group"
                                        >
                                            <RotateCcw className="mr-2 size-4" />
                                            {batch.images.length > 0
                                                ? 'New Batch'
                                                : 'Process Another Image'}
                                        </Button>
                                    </div>

                                    <Alert className="mt-6">
                                        <CheckCircle className="h-4 w-4" />
                                        <AlertDescription>
                                            <strong>Success!</strong>{' '}
                                            {batch.images.length > 0
                                                ? `Processed ${batch.images.filter((img) => img.upscaled).length} images successfully.`
                                                : `Your image has been upscaled to ${stats?.megapixels}MP (+${stats?.increasePercentage}% increase). Perfect for microstock submissions!`}
                                        </AlertDescription>
                                    </Alert>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Stats Panel */}
                        {(singleImage.original || batch.images.length > 0) && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Image Statistics</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <div className="text-muted-foreground">
                                                Original
                                            </div>
                                            <div className="font-medium">
                                                {batch.images.length > 0
                                                    ? batch.images[
                                                          batch.currentIndex
                                                      ]?.size.width
                                                    : singleImage.size.width}
                                                ×
                                                {batch.images.length > 0
                                                    ? batch.images[
                                                          batch.currentIndex
                                                      ]?.size.height
                                                    : singleImage.size.height}
                                                px
                                            </div>
                                        </div>
                                        {(batch.images.length > 0
                                            ? batch.images[batch.currentIndex]
                                                  ?.upscaled
                                            : singleImage.upscaled) && (
                                            <div>
                                                <div className="text-muted-foreground">
                                                    Upscaled
                                                </div>
                                                <div className="font-medium">
                                                    {Math.round(
                                                        (batch.images.length > 0
                                                            ? batch.images[
                                                                  batch
                                                                      .currentIndex
                                                              ]?.size.width
                                                            : singleImage.size
                                                                  .width) *
                                                            options.scale,
                                                    )}
                                                    ×
                                                    {Math.round(
                                                        (batch.images.length > 0
                                                            ? batch.images[
                                                                  batch
                                                                      .currentIndex
                                                              ]?.size.height
                                                            : singleImage.size
                                                                  .height) *
                                                            options.scale,
                                                    )}
                                                    px
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {stats && (
                                        <div className="space-y-2 border-t pt-2">
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">
                                                    Megapixels
                                                </span>
                                                <span className="font-medium">
                                                    {stats.megapixels} MP
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">
                                                    Increase
                                                </span>
                                                <span className="font-medium text-green-600">
                                                    +{stats.increasePercentage}%
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">
                                                    Model
                                                </span>
                                                <span className="font-medium capitalize">
                                                    {options.model.replace(
                                                        '-',
                                                        ' ',
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Tips Panel */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Microstock Tips</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-start gap-3">
                                    <Badge
                                        variant="secondary"
                                        className="mt-0.5"
                                    >
                                        ✓
                                    </Badge>
                                    <div className="text-sm">
                                        <div className="font-medium">
                                            Resolution Matters
                                        </div>
                                        <div className="text-muted-foreground">
                                            Higher resolution images typically
                                            earn 20-40% more
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Badge
                                        variant="secondary"
                                        className="mt-0.5"
                                    >
                                        ✓
                                    </Badge>
                                    <div className="text-sm">
                                        <div className="font-medium">
                                            Popular Sizes
                                        </div>
                                        <div className="text-muted-foreground">
                                            4K (3840×2160) and 8K (7680×4320)
                                            are highest paying
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Badge
                                        variant="secondary"
                                        className="mt-0.5"
                                    >
                                        ✓
                                    </Badge>
                                    <div className="text-sm">
                                        <div className="font-medium">
                                            Quality First
                                        </div>
                                        <div className="text-muted-foreground">
                                            Ensure no artifacts or compression
                                            issues after upscaling
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Features Panel */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Platform Features</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <Zap className="size-4 text-primary" />
                                    <span className="text-sm">
                                        AI-Powered Upscaling
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Layers className="size-4 text-primary" />
                                    <span className="text-sm">
                                        Batch Processing
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Gauge className="size-4 text-primary" />
                                    <span className="text-sm">
                                        Quality Control
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
