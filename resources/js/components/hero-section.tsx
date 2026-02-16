import { router } from '@inertiajs/react';
import {
    ArrowRight,
    DollarSign,
    Image,
    Layers,
    Shield,
    Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

export default function HeroSection() {
    return (
        <section className="relative overflow-hidden bg-gradient-to-br from-background to-muted py-20 lg:py-32">
            <div className="container mx-auto px-4">
                <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
                    {/* Left Content */}
                    <div className="space-y-8">
                        <div className="space-y-4">
                            <Badge
                                variant="secondary"
                                className="px-3 py-1 text-sm"
                            >
                                <Zap className="mr-2 size-4" />
                                AI-Powered Upscaling
                            </Badge>

                            <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                                Transform Your Images with
                                <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                                    {' '}
                                    Professional AI
                                </span>
                            </h1>

                            <p className="max-w-2xl text-lg text-muted-foreground">
                                Scale your microstock portfolio to new heights
                                with cutting-edge AI upscaling. Enhance details,
                                increase resolution, and maximize your earning
                                potential with industry-leading quality control.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4">
                            <Button
                                size="lg"
                                className="group"
                                onClick={() => router.visit('/tool/upscale')}
                            >
                                Start Upscaling Now
                                <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-1" />
                            </Button>
                            <Button variant="outline" size="lg">
                                View Demo
                            </Button>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-3 gap-6 border-t pt-8">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-primary">
                                    10M+
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    Images Processed
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-primary">
                                    4.9★
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    User Rating
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-primary">
                                    24/7
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    AI Processing
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Content - Feature Cards */}
                    <div className="space-y-6">
                        <Card className="border-2 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Image className="size-5 text-primary" />
                                    Multi-AI Engine
                                </CardTitle>
                                <CardDescription>
                                    ESRGAN, Real-ESRGAN, GFPGAN, and proprietary
                                    models working together
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-3">
                                    {['2x', '4x', '8x', 'Custom'].map(
                                        (scale) => (
                                            <Badge
                                                key={scale}
                                                variant="secondary"
                                                className="justify-center py-2"
                                            >
                                                {scale} Scaling
                                            </Badge>
                                        ),
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <div className="grid grid-cols-2 gap-4">
                            <Card className="transition-shadow hover:shadow-md">
                                <CardHeader className="pb-3">
                                    <Layers className="mb-2 size-8 text-primary" />
                                    <CardTitle className="text-lg">
                                        Batch Processing
                                    </CardTitle>
                                    <CardDescription>
                                        Process multiple images simultaneously
                                    </CardDescription>
                                </CardHeader>
                            </Card>

                            <Card className="transition-shadow hover:shadow-md">
                                <CardHeader className="pb-3">
                                    <Shield className="mb-2 size-8 text-primary" />
                                    <CardTitle className="text-lg">
                                        Secure & Private
                                    </CardTitle>
                                    <CardDescription>
                                        Encrypted storage, never train on your
                                        images
                                    </CardDescription>
                                </CardHeader>
                            </Card>
                        </div>

                        <Card className="border-primary/20 bg-gradient-to-r from-primary/10 to-purple-600/10">
                            <CardHeader>
                                <DollarSign className="mb-2 size-8 text-primary" />
                                <CardTitle>
                                    Earn More with Higher Resolutions
                                </CardTitle>
                                <CardDescription>
                                    Increase your microstock earnings by up to
                                    300% with professional upscaling
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </div>
                </div>
            </div>
        </section>
    );
}
