import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service | All American Boutique',
  description: 'Terms and conditions for using All American Boutique boutique e-commerce platform.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 to-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-light text-neutral-900 mb-4">
            Terms of Service
          </h1>
          <p className="text-neutral-600 text-lg">
            Last Updated: March 1, 2026
          </p>
        </div>

        {/* Content */}
        <div className="prose prose-neutral max-w-none space-y-8">
          {/* Overview */}
          <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-8">
            <h2 className="text-2xl font-light text-neutral-900 mb-4">Overview</h2>
            <p className="text-neutral-700 leading-relaxed">
              This website is operated by <span className="font-medium">All American Boutique</span>. Throughout the site, 
              the terms "we", "us" and "our" refer to All American Boutique. All American Boutique offers this website, including 
              all information, tools and services available from this site to you, the user, conditioned upon your 
              acceptance of all terms, conditions, policies and notices stated here.
            </p>
            <p className="text-neutral-700 leading-relaxed mt-4">
              By visiting our site and/or purchasing something from us, you engage in our "Service" and agree to be 
              bound by the following terms and conditions ("Terms of Service", "Terms"), including those additional 
              terms and conditions and policies referenced herein and/or available by hyperlink. These Terms of Service 
              apply to all users of the site, including without limitation users who are browsers, vendors, customers, 
              merchants, and/or contributors of content.
            </p>
            <div className="bg-primary-50 border-l-4 border-primary-600 p-4 mt-6">
              <p className="text-neutral-700 font-medium">
                Please read these Terms of Service carefully before accessing or using our website. By accessing or 
                using any part of the site, you agree to be bound by these Terms of Service.
              </p>
            </div>
          </div>

          {/* Section 1 */}
          <section>
            <div className="bg-neutral-50 rounded-lg p-6 border-l-4 border-primary-600">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">1. Online Store Terms</h2>
              <div className="space-y-3 text-neutral-700">
                <p>
                  By agreeing to these Terms of Service, you represent that you are at least the age of majority 
                  in your state or province of residence, or that you are the age of majority in your state or 
                  province of residence and you have given us your consent to allow any of your minor dependents 
                  to use this site.
                </p>
                <p>
                  You may not use our products for any illegal or unauthorized purpose nor may you, in the use of 
                  the Service, violate any laws in your jurisdiction (including but not limited to copyright laws).
                </p>
                <p>
                  You must not transmit any worms or viruses or any code of a destructive nature. A breach or 
                  violation of any of the Terms will result in an immediate termination of your Services.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section>
            <div className="bg-white border border-neutral-200 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">2. General Conditions</h2>
              <div className="space-y-3 text-neutral-700">
                <p>
                  We reserve the right to refuse service to anyone for any reason at any time.
                </p>
                <p>
                  You understand that your content (not including credit card information), may be transferred 
                  unencrypted and involve (a) transmissions over various networks; and (b) changes to conform and 
                  adapt to technical requirements of connecting networks or devices. Credit card information is 
                  always encrypted during transfer over networks.
                </p>
                <p>
                  You agree not to reproduce, duplicate, copy, sell, resell or exploit any portion of the Service, 
                  use of the Service, or access to the Service or any contact on the website through which the 
                  service is provided, without express written permission by us.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section>
            <div className="bg-neutral-50 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">
                3. Accuracy, Completeness and Timeliness of Information
              </h2>
              <p className="text-neutral-700 leading-relaxed">
                We are not responsible if information made available on this site is not accurate, complete or current. 
                The material on this site is provided for general information only and should not be relied upon or 
                used as the sole basis for making decisions without consulting primary, more accurate, more complete 
                or more timely sources of information. Any reliance on the material on this site is at your own risk.
              </p>
            </div>
          </section>

          {/* Section 4 */}
          <section>
            <div className="bg-white border border-neutral-200 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">
                4. Modifications to the Service and Prices
              </h2>
              <div className="space-y-3 text-neutral-700">
                <p>
                  Prices for our products are subject to change without notice.
                </p>
                <p>
                  We reserve the right at any time to modify or discontinue the Service (or any part or content 
                  thereof) without notice at any time. We shall not be liable to you or to any third-party for 
                  any modification, price change, suspension or discontinuance of the Service.
                </p>
              </div>
            </div>
          </section>

          {/* Section 5 */}
          <section>
            <div className="bg-neutral-50 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">5. Products or Services</h2>
              <div className="space-y-3 text-neutral-700">
                <p>
                  Certain products or services may be available exclusively online through the website. These 
                  products or services may have limited quantities and are subject to return or exchange only 
                  according to our Return Policy.
                </p>
                <p>
                  We have made every effort to display as accurately as possible the colors and images of our 
                  products that appear at the store. We cannot guarantee that your computer monitor's display 
                  of any color will be accurate.
                </p>
                <p>
                  We reserve the right, but are not obligated, to limit the sales of our products or Services 
                  to any person, geographic region or jurisdiction. We may exercise this right on a case-by-case 
                  basis. We reserve the right to limit the quantities of any products or services that we offer.
                </p>
              </div>
            </div>
          </section>

          {/* Section 6 */}
          <section>
            <div className="bg-white border border-neutral-200 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">
                6. Accuracy of Billing and Account Information
              </h2>
              <div className="space-y-3 text-neutral-700">
                <p>
                  We reserve the right to refuse any order you place with us. We may, in our sole discretion, 
                  limit or cancel quantities purchased per person, per household or per order.
                </p>
                <p>
                  You agree to provide current, complete and accurate purchase and account information for all 
                  purchases made at our store. You agree to promptly update your account and other information, 
                  including your email address and credit card numbers and expiration dates, so that we can 
                  complete your transactions and contact you as needed.
                </p>
              </div>
            </div>
          </section>

          {/* Section 7 */}
          <section>
            <div className="bg-neutral-50 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">7. Optional Tools</h2>
              <p className="text-neutral-700 leading-relaxed">
                We may provide you with access to third-party tools over which we neither monitor nor have any 
                control nor input. You acknowledge and agree that we provide access to such tools "as is" and 
                "as available" without any warranties, representations or conditions of any kind and without any 
                endorsement. We shall have no liability whatsoever arising from or relating to your use of 
                optional third-party tools.
              </p>
            </div>
          </section>

          {/* Section 8 */}
          <section>
            <div className="bg-white border border-neutral-200 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">8. Third-Party Links</h2>
              <p className="text-neutral-700 leading-relaxed">
                Certain content, products and services available via our Service may include materials from 
                third-parties. Third-party links on this site may direct you to third-party websites that are 
                not affiliated with us. We are not responsible for examining or evaluating the content or 
                accuracy and we do not warrant and will not have any liability or responsibility for any 
                third-party materials or websites, or for any other materials, products, or services of third-parties.
              </p>
            </div>
          </section>

          {/* Section 9 */}
          <section>
            <div className="bg-neutral-50 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">
                9. User Comments, Feedback and Other Submissions
              </h2>
              <div className="space-y-3 text-neutral-700">
                <p>
                  If, at our request, you send certain specific submissions (for example contest entries) or 
                  without a request from us you send creative ideas, suggestions, proposals, plans, or other 
                  materials, whether online, by email, by postal mail, or otherwise (collectively, 'comments'), 
                  you agree that we may, at any time, without restriction, edit, copy, publish, distribute, 
                  translate and otherwise use in any medium any comments that you forward to us.
                </p>
                <p>
                  You agree that your comments will not violate any right of any third-party, including copyright, 
                  trademark, privacy, personality or other personal or proprietary right. You further agree that 
                  your comments will not contain libelous or otherwise unlawful, abusive or obscene material, or 
                  contain any computer virus or other malware that could in any way affect the operation of the 
                  Service or any related website.
                </p>
              </div>
            </div>
          </section>

          {/* Section 10 */}
          <section>
            <div className="bg-white border border-neutral-200 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">10. Personal Information</h2>
              <p className="text-neutral-700 leading-relaxed">
                Your submission of personal information through the store is governed by our Privacy Policy. 
                To view our Privacy Policy, please visit{' '}
                <a href="/privacy" className="text-primary-600 hover:text-primary-700 underline">
                  our Privacy Policy page
                </a>.
              </p>
            </div>
          </section>

          {/* Section 11 */}
          <section>
            <div className="bg-neutral-50 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">
                11. Errors, Inaccuracies and Omissions
              </h2>
              <p className="text-neutral-700 leading-relaxed">
                Occasionally there may be information on our site or in the Service that contains typographical 
                errors, inaccuracies or omissions that may relate to product descriptions, pricing, promotions, 
                offers, product shipping charges, transit times and availability. We reserve the right to correct 
                any errors, inaccuracies or omissions, and to change or update information or cancel orders if 
                any information in the Service or on any related website is inaccurate at any time without prior 
                notice (including after you have submitted your order).
              </p>
            </div>
          </section>

          {/* Section 12 */}
          <section>
            <div className="bg-white border border-neutral-200 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">12. Prohibited Uses</h2>
              <div className="space-y-3 text-neutral-700">
                <p>
                  In addition to other prohibitions as set forth in the Terms of Service, you are prohibited 
                  from using the site or its content:
                </p>
                <ul className="space-y-2 ml-4">
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">•</span>
                    <span>For any unlawful purpose</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">•</span>
                    <span>To solicit others to perform or participate in any unlawful acts</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">•</span>
                    <span>To violate any international, federal, provincial or state regulations, rules, laws, or local ordinances</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">•</span>
                    <span>To infringe upon or violate our intellectual property rights or the intellectual property rights of others</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">•</span>
                    <span>To harass, abuse, insult, harm, defame, slander, disparage, intimidate, or discriminate</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">•</span>
                    <span>To submit false or misleading information</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary-600 mr-2">•</span>
                    <span>To upload or transmit viruses or any other type of malicious code</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 13 */}
          <section>
            <div className="bg-neutral-50 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">
                13. Disclaimer of Warranties; Limitation of Liability
              </h2>
              <div className="space-y-3 text-neutral-700">
                <p>
                  We do not guarantee, represent or warrant that your use of our service will be uninterrupted, 
                  timely, secure or error-free. We do not warrant that the results that may be obtained from the 
                  use of the service will be accurate or reliable.
                </p>
                <p>
                  You expressly agree that your use of, or inability to use, the service is at your sole risk. 
                  The service and all products and services delivered to you through the service are (except as 
                  expressly stated by us) provided 'as is' and 'as available' for your use, without any 
                  representation, warranties or conditions of any kind, either express or implied.
                </p>
                <p className="font-medium">
                  In no case shall All American Boutique, our directors, officers, employees, affiliates, agents, 
                  contractors, interns, suppliers, service providers or licensors be liable for any injury, loss, 
                  claim, or any direct, indirect, incidental, punitive, special, or consequential damages of any 
                  kind, including, without limitation lost profits, lost revenue, lost savings, loss of data, 
                  replacement costs, or any similar damages.
                </p>
              </div>
            </div>
          </section>

          {/* Section 14 */}
          <section>
            <div className="bg-white border border-neutral-200 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">14. Indemnification</h2>
              <p className="text-neutral-700 leading-relaxed">
                You agree to indemnify, defend and hold harmless All American Boutique and our parent, subsidiaries, 
                affiliates, partners, officers, directors, agents, contractors, licensors, service providers, 
                subcontractors, suppliers, interns and employees, harmless from any claim or demand, including 
                reasonable attorneys' fees, made by any third-party due to or arising out of your breach of these 
                Terms of Service or the documents they incorporate by reference, or your violation of any law or 
                the rights of a third-party.
              </p>
            </div>
          </section>

          {/* Section 15 */}
          <section>
            <div className="bg-neutral-50 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">15. Severability</h2>
              <p className="text-neutral-700 leading-relaxed">
                In the event that any provision of these Terms of Service is determined to be unlawful, void or 
                unenforceable, such provision shall nonetheless be enforceable to the fullest extent permitted by 
                applicable law, and the unenforceable portion shall be deemed to be severed from these Terms of 
                Service, such determination shall not affect the validity and enforceability of any other remaining 
                provisions.
              </p>
            </div>
          </section>

          {/* Section 16 */}
          <section>
            <div className="bg-white border border-neutral-200 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">16. Termination</h2>
              <p className="text-neutral-700 leading-relaxed">
                The obligations and liabilities of the parties incurred prior to the termination date shall survive 
                the termination of this agreement for all purposes. These Terms of Service are effective unless and 
                until terminated by either you or us. You may terminate these Terms of Service at any time by 
                notifying us that you no longer wish to use our Services, or when you cease using our site.
              </p>
            </div>
          </section>

          {/* Section 17 */}
          <section>
            <div className="bg-neutral-50 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">17. Entire Agreement</h2>
              <p className="text-neutral-700 leading-relaxed">
                The failure of us to exercise or enforce any right or provision of these Terms of Service shall 
                not constitute a waiver of such right or provision. These Terms of Service and any policies or 
                operating rules posted by us on this site or in respect to The Service constitutes the entire 
                agreement and understanding between you and us and govern your use of the Service, superseding 
                any prior or contemporaneous agreements, communications and proposals, whether oral or written, 
                between you and us.
              </p>
            </div>
          </section>

          {/* Section 18 */}
          <section>
            <div className="bg-white border border-neutral-200 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">18. Governing Law</h2>
              <p className="text-neutral-700 leading-relaxed">
                These Terms of Service and any separate agreements whereby we provide you Services shall be 
                governed by and construed in accordance with the laws of 104 W. Broad Street, Richmond, 
                Virginia 23234.
              </p>
            </div>
          </section>

          {/* Section 19 */}
          <section>
            <div className="bg-neutral-50 rounded-lg p-6">
              <h2 className="text-2xl font-light text-neutral-900 mb-4">19. Changes to Terms of Service</h2>
              <p className="text-neutral-700 leading-relaxed">
                You can review the most current version of the Terms of Service at any time at this page. We 
                reserve the right, at our sole discretion, to update, change or replace any part of these Terms 
                of Service by posting updates and changes to our website. It is your responsibility to check our 
                website periodically for changes. Your continued use of or access to our website or the Service 
                following the posting of any changes to these Terms of Service constitutes acceptance of those 
                changes.
              </p>
            </div>
          </section>

          {/* Mobile Terms Section */}
          <section>
            <div className="bg-gradient-to-br from-primary-50 to-neutral-50 rounded-lg p-8 border-2 border-primary-200">
              <h2 className="text-3xl font-light text-neutral-900 mb-6">Mobile Terms of Service</h2>
              
              <div className="space-y-4 text-neutral-700">
                <p>
                  The All American Boutique mobile message service (the "Service") is operated by All American Boutique. 
                  Your use of the Service constitutes your agreement to these mobile terms and conditions.
                </p>

                <div className="bg-white rounded-lg p-6 space-y-4">
                  <h3 className="text-xl font-medium text-neutral-900">SMS/Text Messaging</h3>
                  <p>
                    By consenting to All American Boutique SMS/text messaging service, you agree to receive recurring 
                    SMS/text messages from and on behalf of All American Boutique through your wireless provider to the 
                    mobile number you provided, even if your mobile number is registered on any state or federal 
                    Do Not Call list.
                  </p>
                  <p>
                    Text messages may be sent using an automatic telephone dialing system or other technology. 
                    Service-related messages may include updates, alerts, and information (e.g., order updates, 
                    account alerts, etc.). Promotional messages may include promotions, specials, and other 
                    marketing offers (e.g., cart reminders).
                  </p>
                </div>

                <div className="bg-white rounded-lg p-6 space-y-4">
                  <h3 className="text-xl font-medium text-neutral-900">Message Frequency & Charges</h3>
                  <p>
                    We do not charge for the Service, but you are responsible for all charges and fees associated 
                    with text messaging imposed by your wireless provider. Message frequency varies. Message and 
                    data rates may apply. Check your mobile plan and contact your wireless provider for details.
                  </p>
                </div>

                <div className="bg-white rounded-lg p-6 space-y-4">
                  <h3 className="text-xl font-medium text-neutral-900">Opt-Out Instructions</h3>
                  <p>
                    You may opt-out of the Service at any time. Text the single keyword command{' '}
                    <span className="font-mono bg-neutral-100 px-2 py-1 rounded">STOP</span> to{' '}
                    <span className="font-medium">+232 80 494 633</span> or click the unsubscribe link (where available) 
                    in any text message to cancel. You'll receive a one-time opt-out confirmation text message. 
                    No further messages will be sent to your mobile device, unless initiated by you.
                  </p>
                </div>

                <div className="bg-white rounded-lg p-6 space-y-4">
                  <h3 className="text-xl font-medium text-neutral-900">Support</h3>
                  <p>
                    For Service support or assistance, text{' '}
                    <span className="font-mono bg-neutral-100 px-2 py-1 rounded">HELP</span> to{' '}
                    <span className="font-medium">+232 80 494 633</span> or email{' '}
                    <a href="mailto:info@allamericanboutique.com" className="text-primary-600 hover:text-primary-700 underline">
                      info@allamericanboutique.com
                    </a>.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Contact Section */}
          <section>
            <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 rounded-lg p-8 text-center text-white">
              <h2 className="text-2xl font-light mb-4">Questions About Our Terms?</h2>
              <p className="text-neutral-300 mb-6">
                Questions about the Terms of Service should be sent to us at:
              </p>
              <a 
                href="mailto:info@allamericanboutique.com" 
                className="inline-block bg-white text-neutral-900 px-8 py-3 rounded-md hover:bg-neutral-100 transition-colors font-medium"
              >
                info@allamericanboutique.com
              </a>
              <p className="text-neutral-400 text-sm mt-6">
                Goderich &amp; Hill Cot, Freetown, Sierra Leone • +232 80 494 633
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
