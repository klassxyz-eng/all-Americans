import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | All American Boutique',
  description: 'Privacy policy for All American Boutique boutique - how we collect, use, and protect your personal information.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 to-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-light text-neutral-900 mb-4">
            Privacy Policy
          </h1>
          <p className="text-neutral-600 text-lg">
            Effective Date: April 1, 2015 | Last Updated: March 1, 2026
          </p>
        </div>

        {/* Content */}
        <div className="prose prose-neutral max-w-none">
          <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-8 mb-8">
            <p className="text-neutral-700 leading-relaxed">
              This privacy policy outlines how <span className="font-medium">klassboutique.com</span> uses and protects any information 
              that you provide when using this website. All American Boutique is committed to ensuring that your privacy is protected. 
              Should we ask you to provide certain information by which you can be identified when using this website, 
              you can be assured that it will only be used in accordance with this privacy statement.
            </p>
            <p className="text-neutral-700 leading-relaxed mt-4">
              All American Boutique may change this policy from time to time by updating this page. You should occasionally check 
              this page to ensure that you are happy with any changes.
            </p>
          </div>

          {/* Information We Collect */}
          <section className="mb-10">
            <h2 className="text-2xl font-light text-neutral-900 mb-4 pb-2 border-b border-neutral-200">
              Information We Collect
            </h2>
            <div className="bg-neutral-50 rounded-lg p-6">
              <p className="text-neutral-700 mb-4">We may collect the following information:</p>
              <ul className="space-y-2 text-neutral-700">
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Name and contact information</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Email address for order confirmations and communications</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Shipping and billing addresses</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Demographic information such as postcode, preferences, and interests</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Payment information (processed securely through our payment providers)</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Other information relevant to customer surveys and/or offers</span>
                </li>
              </ul>
            </div>
          </section>

          {/* How We Use Information */}
          <section className="mb-10">
            <h2 className="text-2xl font-light text-neutral-900 mb-4 pb-2 border-b border-neutral-200">
              How We Use Your Information
            </h2>
            <div className="space-y-4">
              <p className="text-neutral-700">
                We require this information to understand your needs and provide you with a better service, 
                and in particular for the following reasons:
              </p>
              <div className="grid gap-4">
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <h3 className="font-medium text-neutral-900 mb-2">Internal Record Keeping</h3>
                  <p className="text-neutral-600 text-sm">
                    We maintain records to process your orders and provide customer support.
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <h3 className="font-medium text-neutral-900 mb-2">Product & Service Improvement</h3>
                  <p className="text-neutral-600 text-sm">
                    We use information to improve our products, services, and website experience.
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <h3 className="font-medium text-neutral-900 mb-2">Marketing Communications</h3>
                  <p className="text-neutral-600 text-sm">
                    We may periodically send promotional emails about new products, special offers, or other 
                    information which we think you may find interesting using the email address you have provided.
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <h3 className="font-medium text-neutral-900 mb-2">Market Research</h3>
                  <p className="text-neutral-600 text-sm">
                    From time to time, we may contact you for market research purposes via email, phone, or mail.
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <h3 className="font-medium text-neutral-900 mb-2">Website Customization</h3>
                  <p className="text-neutral-600 text-sm">
                    We may use the information to customize the website according to your interests.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Security */}
          <section className="mb-10">
            <h2 className="text-2xl font-light text-neutral-900 mb-4 pb-2 border-b border-neutral-200">
              Security
            </h2>
            <div className="bg-primary-50 border border-primary-200 rounded-lg p-6">
              <p className="text-neutral-700 leading-relaxed">
                We are committed to ensuring that your information is secure. In order to prevent unauthorized 
                access or disclosure, we have put in place suitable physical, electronic, and managerial procedures 
                to safeguard and secure the information we collect online. All payment information is encrypted 
                and processed through secure payment gateways.
              </p>
            </div>
          </section>

          {/* Cookies */}
          <section className="mb-10">
            <h2 className="text-2xl font-light text-neutral-900 mb-4 pb-2 border-b border-neutral-200">
              How We Use Cookies
            </h2>
            <div className="space-y-4">
              <p className="text-neutral-700">
                A cookie is a small file which asks permission to be placed on your computer's hard drive. 
                Once you agree, the file is added and the cookie helps analyze web traffic or lets you know 
                when you visit a particular site.
              </p>
              <div className="bg-neutral-50 rounded-lg p-6">
                <h3 className="font-medium text-neutral-900 mb-3">What Cookies Do</h3>
                <ul className="space-y-2 text-neutral-700">
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">•</span>
                    <span>Help us analyze web traffic and improve our website</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">•</span>
                    <span>Remember your preferences and shopping cart items</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">•</span>
                    <span>Provide a personalized browsing experience</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">•</span>
                    <span>Enable essential website functionality</span>
                  </li>
                </ul>
              </div>
              <p className="text-neutral-700">
                Overall, cookies help us provide you with a better website by enabling us to monitor which 
                pages you find useful and which you do not. A cookie in no way gives us access to your computer 
                or any information about you, other than the data you choose to share with us.
              </p>
              <p className="text-neutral-700">
                You can choose to accept or decline cookies. Most web browsers automatically accept cookies, 
                but you can usually modify your browser setting to decline cookies if you prefer. This may 
                prevent you from taking full advantage of the website.
              </p>
            </div>
          </section>

          {/* Third-Party Links */}
          <section className="mb-10">
            <h2 className="text-2xl font-light text-neutral-900 mb-4 pb-2 border-b border-neutral-200">
              Links to Other Websites
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Our website may contain links to other websites of interest. However, once you have used these 
              links to leave our site, you should note that we do not have any control over that other website. 
              Therefore, we cannot be responsible for the protection and privacy of any information which you 
              provide whilst visiting such sites and such sites are not governed by this privacy statement. 
              You should exercise caution and look at the privacy statement applicable to the website in question.
            </p>
          </section>

          {/* Your Rights */}
          <section className="mb-10">
            <h2 className="text-2xl font-light text-neutral-900 mb-4 pb-2 border-b border-neutral-200">
              Your Rights & Choices
            </h2>
            <div className="space-y-4">
              <p className="text-neutral-700">
                You may choose to restrict the collection or use of your personal information in the following ways:
              </p>
              <div className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
                <div>
                  <h3 className="font-medium text-neutral-900 mb-2">Marketing Opt-Out</h3>
                  <p className="text-neutral-600 text-sm">
                    Whenever you are asked to fill in a form on the website, look for the box that you can click 
                    to indicate that you do not want the information to be used for direct marketing purposes.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium text-neutral-900 mb-2">Change Your Mind</h3>
                  <p className="text-neutral-600 text-sm">
                    If you have previously agreed to us using your personal information for direct marketing 
                    purposes, you may change your mind at any time by contacting us.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium text-neutral-900 mb-2">Data Protection</h3>
                  <p className="text-neutral-600 text-sm">
                    We will not sell, distribute, or lease your personal information to third parties unless 
                    we have your permission or are required by law to do so.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium text-neutral-900 mb-2">Access Your Data</h3>
                  <p className="text-neutral-600 text-sm">
                    You may request details of personal information which we hold about you. If you would like 
                    a copy of the information held on you, please contact us.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section className="mb-10">
            <h2 className="text-2xl font-light text-neutral-900 mb-4 pb-2 border-b border-neutral-200">
              Contact Us
            </h2>
            <div className="bg-gradient-to-br from-primary-50 to-neutral-50 rounded-lg p-8 text-center">
              <p className="text-neutral-700 mb-4">
                If you believe that any information we are holding on you is incorrect or incomplete, 
                or if you have any questions about this privacy policy, please contact us:
              </p>
              <a 
                href="mailto:info@allamericanboutique.com" 
                className="inline-block bg-primary-600 text-white px-8 py-3 rounded-md hover:bg-primary-700 transition-colors"
              >
                info@allamericanboutique.com
              </a>
              <p className="text-neutral-600 text-sm mt-4">
                We will promptly correct any information found to be incorrect.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
