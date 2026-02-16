import { Quote, Star, TrendingUp } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

const TESTIMONIALS = [
    {
        name: 'Sarah Chen',
        role: 'Professional Photographer',
        company: 'Shutterstock Contributor',
        content:
            'This tool transformed my entire portfolio. I went from selling 50 images per month to over 200 after upscaling. The quality is indistinguishable from native high-res shots.',
        rating: 5,
        avatar: '/avatars/sarah.jpg',
        stats: '300% increase in sales',
    },
    {
        name: 'Marcus Rodriguez',
        role: 'Microstock Creator',
        company: 'Adobe Stock Elite',
        content:
            'As someone who started with older equipment, this upscaler helped me compete with modern photographers. My earnings doubled in just two months of using the Pro plan.',
        rating: 5,
        avatar: '/avatars/marcus.jpg',
        stats: '200% ROI on subscription',
    },
    {
        name: 'Emma Thompson',
        role: 'Photo Agency Owner',
        company: 'CreativeStock Media',
        content:
            'We now recommend this to all our contributing photographers. The batch processing saves us countless hours, and the compliance checking ensures everything meets platform standards.',
        rating: 5,
        avatar: '/avatars/emma.jpg',
        stats: 'Agency-wide adoption',
    },
];

export default function TestimonialsSection() {
    return (
        <section className="bg-muted/30 py-20 lg:py-32">
            <div className="container mx-auto px-4">
                <div className="mb-16 space-y-4 text-center">
                    <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm text-primary">
                        <Star className="size-4 fill-current" />
                        Trusted by 100,000+ Professionals
                    </div>
                    <h2 className="text-3xl font-bold md:text-4xl">
                        What Our
                        <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                            {' '}
                            Users Say
                        </span>
                    </h2>
                    <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                        Join thousands of successful microstock contributors
                        who've transformed their portfolios and income
                    </p>
                </div>

                <div className="grid gap-8 lg:grid-cols-3">
                    {TESTIMONIALS.map((testimonial, index) => (
                        <Card
                            key={index}
                            className="transition-shadow hover:shadow-lg"
                        >
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="size-12">
                                            <AvatarImage
                                                src={testimonial.avatar}
                                                alt={testimonial.name}
                                            />
                                            <AvatarFallback className="bg-primary text-primary-foreground">
                                                {testimonial.name
                                                    .split(' ')
                                                    .map((n) => n[0])
                                                    .join('')}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <CardTitle className="text-base">
                                                {testimonial.name}
                                            </CardTitle>
                                            <CardDescription>
                                                {testimonial.role} at{' '}
                                                {testimonial.company}
                                            </CardDescription>
                                        </div>
                                    </div>
                                    <div className="flex">
                                        {[...Array(testimonial.rating)].map(
                                            (_, i) => (
                                                <Star
                                                    key={i}
                                                    className="size-4 fill-yellow-400 text-yellow-400"
                                                />
                                            ),
                                        )}
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4">
                                <Quote className="size-6 text-muted-foreground" />
                                <p className="text-muted-foreground italic">
                                    "{testimonial.content}"
                                </p>

                                <div className="border-t pt-4">
                                    <div className="flex items-center gap-2 text-primary">
                                        <TrendingUp className="size-4" />
                                        <span className="font-medium">
                                            {testimonial.stats}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Results Showcase */}
                <div className="mt-20">
                    <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-purple-600/5">
                        <CardHeader className="text-center">
                            <CardTitle className="text-2xl">
                                Real Results From Our Community
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-8 text-center md:grid-cols-3">
                                <div>
                                    <div className="mb-2 text-4xl font-bold text-primary">
                                        $2.3M+
                                    </div>
                                    <div className="text-muted-foreground">
                                        Additional Revenue Generated
                                    </div>
                                </div>
                                <div>
                                    <div className="mb-2 text-4xl font-bold text-primary">
                                        847%
                                    </div>
                                    <div className="text-muted-foreground">
                                        Average Earnings Increase
                                    </div>
                                </div>
                                <div>
                                    <div className="mb-2 text-4xl font-bold text-primary">
                                        15min
                                    </div>
                                    <div className="text-muted-foreground">
                                        Avg. Time Per Image
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* CTA */}
                <div className="mt-16 text-center">
                    <Card className="mx-auto max-w-2xl">
                        <CardHeader>
                            <CardTitle>
                                Ready to Transform Your Portfolio?
                            </CardTitle>
                            <CardDescription>
                                Join thousands of successful microstock
                                contributors who trust our AI-powered upscaling
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col justify-center gap-4 sm:flex-row">
                            <button className="rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90">
                                Start Free Trial
                            </button>
                            <button className="rounded-md border border-input bg-background px-6 py-3 font-medium transition-colors hover:bg-accent">
                                Schedule Demo
                            </button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
    );
}
