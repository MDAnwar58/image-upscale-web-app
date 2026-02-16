import {
    Calendar,
    Camera,
    CheckCircle,
    Eye,
    FileImage,
    Palette,
    ScanFace,
    Target,
    Workflow,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

const FEATURES = [
    {
        icon: ScanFace,
        title: 'Advanced Face Enhancement',
        description:
            'GFPGAN technology specifically designed for portrait restoration and facial detail enhancement',
        features: [
            'Skin smoothing',
            'Facial feature sharpening',
            'Natural enhancement',
        ],
        badge: 'AI-Powered',
    },
    {
        icon: FileImage,
        title: 'Multi-Format Support',
        description:
            'Comprehensive support for all professional image formats with metadata preservation',
        features: [
            'JPEG, PNG, TIFF, WebP',
            'PSD layers preserved',
            'EXIF data maintained',
        ],
        badge: 'Professional',
    },
    {
        icon: Calendar,
        title: 'Stock Agency Compliance',
        description:
            'Automatic validation against Shutterstock, Adobe Stock, and other platform requirements',
        features: [
            'Resolution checks',
            'Aspect ratio validation',
            'Quality scoring',
        ],
        badge: 'Compliance',
    },
    {
        icon: Palette,
        title: 'Custom Enhancement Controls',
        description:
            'Fine-tune your upscaling with granular control over noise reduction and detail enhancement',
        features: [
            'Noise reduction sliders',
            'Detail enhancement levels',
            'Artifact removal',
        ],
        badge: 'Precision',
    },
    {
        icon: Target,
        title: 'Revenue Optimization',
        description:
            'Calculate potential earnings increases and identify portfolio optimization opportunities',
        features: [
            'Earnings projection',
            'Portfolio analysis',
            'Market demand insights',
        ],
        badge: 'Profit Max',
    },
    {
        icon: Workflow,
        title: 'Workflow Automation',
        description:
            'Streamlined batch processing with preset creation and export automation',
        features: [
            'Project templates',
            'Bulk processing',
            'Auto-export settings',
        ],
        badge: 'Efficiency',
    },
];

export default function FeaturesSection() {
    return (
        <section className="bg-muted/30 py-20 lg:py-32">
            <div className="container mx-auto px-4">
                <div className="mb-16 space-y-4 text-center">
                    <Badge variant="secondary" className="px-3 py-1 text-sm">
                        Professional Features
                    </Badge>
                    <h2 className="text-3xl font-bold md:text-4xl">
                        Everything You Need for
                        <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                            {' '}
                            Professional Stock Photography
                        </span>
                    </h2>
                    <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                        Purpose-built tools for microstock contributors who
                        demand professional quality and maximum earnings
                        potential
                    </p>
                </div>

                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {FEATURES.map((feature, index) => (
                        <Card
                            key={index}
                            className="border-border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                        >
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="rounded-lg bg-primary/10 p-3">
                                        <feature.icon className="size-6 text-primary" />
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="text-xs"
                                    >
                                        {feature.badge}
                                    </Badge>
                                </div>
                                <CardTitle className="mt-4 text-xl">
                                    {feature.title}
                                </CardTitle>
                                <CardDescription>
                                    {feature.description}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {feature.features.map((item, itemIndex) => (
                                        <li
                                            key={itemIndex}
                                            className="flex items-center gap-2 text-sm"
                                        >
                                            <CheckCircle className="size-4 flex-shrink-0 text-green-500" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Additional Tools */}
                <div className="mt-20 grid gap-8 lg:grid-cols-2">
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <Camera className="mb-2 size-8 text-primary" />
                            <CardTitle>Side-by-Side Comparison</CardTitle>
                            <CardDescription>
                                Compare original and upscaled versions with
                                interactive sliders to ensure perfect results
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-lg bg-muted p-4 text-center">
                                <div className="text-sm text-muted-foreground">
                                    Interactive comparison tool visualization
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <Eye className="mb-2 size-8 text-primary" />
                            <CardTitle>Quality Assurance</CardTitle>
                            <CardDescription>
                                Multi-layer quality checking ensures your
                                upscaled images meet professional standards
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm">
                                    Sharpness Analysis
                                </span>
                                <Badge variant="secondary">AI-Powered</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm">Color Accuracy</span>
                                <Badge variant="secondary">
                                    Delta E {'<'} 2
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm">Noise Levels</span>
                                <Badge variant="secondary">
                                    Below Threshold
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
    );
}
