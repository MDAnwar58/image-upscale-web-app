import {
    Github,
    Image as ImageIcon,
    Linkedin,
    Mail,
    MapPin,
    Phone,
    Shield,
    Twitter,
    Youtube,
    Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

export default function Footer() {
    return (
        <footer className="border-t bg-background">
            <div className="container mx-auto px-4 py-12">
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                    {/* Company Info */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <div className="rounded-lg bg-primary p-2">
                                <ImageIcon className="size-5 text-primary-foreground" />
                            </div>
                            <span className="text-xl font-bold">Upscaly</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Professional AI-powered image upscaling for
                            microstock photographers and creative professionals.
                        </p>
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                size="icon"
                                className="rounded-full"
                            >
                                <Github className="size-4" />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="rounded-full"
                            >
                                <Twitter className="size-4" />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="rounded-full"
                            >
                                <Linkedin className="size-4" />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="rounded-full"
                            >
                                <Youtube className="size-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Product Links */}
                    <div className="space-y-4">
                        <h3 className="font-semibold">Product</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Features
                                </Button>
                            </li>
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Pricing
                                </Button>
                            </li>
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    API
                                </Button>
                            </li>
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Integrations
                                </Button>
                            </li>
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Roadmap
                                </Button>
                            </li>
                        </ul>
                    </div>

                    {/* Resources */}
                    <div className="space-y-4">
                        <h3 className="font-semibold">Resources</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Documentation
                                </Button>
                            </li>
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Tutorials
                                </Button>
                            </li>
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Blog
                                </Button>
                            </li>
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Community
                                </Button>
                            </li>
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Support
                                </Button>
                            </li>
                        </ul>
                    </div>

                    {/* Company */}
                    <div className="space-y-4">
                        <h3 className="font-semibold">Company</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    About
                                </Button>
                            </li>
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Careers
                                </Button>
                            </li>
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Contact
                                </Button>
                            </li>
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Partners
                                </Button>
                            </li>
                            <li>
                                <Button
                                    variant="link"
                                    className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                >
                                    Legal
                                </Button>
                            </li>
                        </ul>
                    </div>
                </div>

                <Separator className="my-8" />

                {/* Bottom Section */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {/* Contact Info */}
                    <div className="space-y-3">
                        <h4 className="font-medium">Contact Us</h4>
                        <div className="space-y-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <Mail className="size-4" />
                                <span>support@upscaly.com</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Phone className="size-4" />
                                <span>+1 (555) 123-4567</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <MapPin className="size-4" />
                                <span>San Francisco, CA</span>
                            </div>
                        </div>
                    </div>

                    {/* Trust Badges */}
                    <div className="space-y-3">
                        <h4 className="font-medium">Trusted & Secure</h4>
                        <div className="flex flex-wrap gap-3">
                            <div className="flex items-center gap-1 rounded bg-green-50 px-2 py-1 text-xs text-green-700">
                                <Shield className="size-3" />
                                <span>GDPR Compliant</span>
                            </div>
                            <div className="flex items-center gap-1 rounded bg-blue-50 px-2 py-1 text-xs text-blue-700">
                                <Zap className="size-3" />
                                <span>24/7 Processing</span>
                            </div>
                        </div>
                    </div>

                    {/* Newsletter */}
                    <div className="space-y-3">
                        <h4 className="font-medium">Stay Updated</h4>
                        <div className="flex gap-2">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="flex-1 rounded-md border px-3 py-2 text-sm"
                            />
                            <Button size="sm">Subscribe</Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Get updates on new features and industry insights
                        </p>
                    </div>
                </div>

                <Separator className="my-8" />

                {/* Copyright */}
                <div className="flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground md:flex-row">
                    <div className="flex flex-wrap gap-4">
                        <span>© 2024 Upscaly. All rights reserved.</span>
                        <div className="flex gap-4">
                            <Button
                                variant="link"
                                className="h-auto p-0 text-sm text-muted-foreground hover:text-foreground"
                            >
                                Privacy Policy
                            </Button>
                            <Button
                                variant="link"
                                className="h-auto p-0 text-sm text-muted-foreground hover:text-foreground"
                            >
                                Terms of Service
                            </Button>
                            <Button
                                variant="link"
                                className="h-auto p-0 text-sm text-muted-foreground hover:text-foreground"
                            >
                                Cookie Policy
                            </Button>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                        <span>Made with</span>
                        <span className="text-red-500">♥</span>
                        <span>for creators worldwide</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
