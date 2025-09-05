export default function PrivacyPolicyPage() {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="prose prose-invert max-w-none">
                <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
                <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

                <p>
                    Welcome to Aniex. We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website.
                </p>

                <h2 className="text-2xl font-bold tracking-tight mt-8">Information We Collect</h2>
                <p>
                    We may collect information about you in a variety of ways. The information we may collect on the Site includes:
                </p>
                <ul>
                    <li>
                        <strong>Usage Data:</strong> We may automatically collect information your browser sends whenever you visit our Site. This may include your computer's Internet Protocol (IP) address, browser type, browser version, the pages of our Site that you visit, the time and date of your visit, the time spent on those pages, and other statistics.
                    </li>
                    <li>
                        <strong>Tracking & Cookies Data:</strong> We use cookies and similar tracking technologies to track the activity on our Service and hold certain information. Cookies are files with a small amount of data which may include an anonymous unique identifier. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our Service.
                    </li>
                </ul>

                 <h2 className="text-2xl font-bold tracking-tight mt-8">Use of Your Information</h2>
                 <p>
                    Having accurate information permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Site to:
                </p>
                 <ul>
                    <li>Improve our website and your user experience.</li>
                    <li>Monitor and analyze usage and trends to improve your experience with the Site.</li>
                    <li>Keep track of your viewing history to provide personalized recommendations.</li>
                 </ul>


                <h2 className="text-2xl font-bold tracking-tight mt-8">Contact Us</h2>
                <p>
                    If you have questions or comments about this Privacy Policy, please contact us.
                </p>
            </div>
        </div>
    );
}
