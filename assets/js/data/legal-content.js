/* ==========================================================================
   Lunavia — 法律与信任页面内容
   来源：12首版细节规则 §11.2 - §11.7（首版英文范文，逐字保留）
   规则：
   - {effective_date} / {support_email} 等占位符统一由 config.legal 注入
   - 严禁出现 12号 §11.8 列出的禁用表达
   - 结构化存放而不是硬编码进 HTML，保证 6 个页面文案口径唯一、便于法务替换
   ========================================================================== */

(function (w) {
  'use strict';

  /** p = 段落；ul = 无序列表 */
  const p = (text) => ({ type: 'p', text: text });
  const ul = (items) => ({ type: 'ul', items: items });

  w.LEGAL_CONTENT = {

    /* ------------------------------------------------------------------ */
    terms: {
      id: 'terms',
      title: 'Terms of Service',
      summary: 'The basic rules for using Lunavia: your account, AI content, Gold Coins, acceptable use and the limits of our responsibility.',
      intro: [
        p('Welcome to Lunavia. Lunavia is an AI-powered self-reflection and entertainment platform. By accessing or using Lunavia, you agree to these Terms of Service.'),
      ],
      sections: [
        {
          n: '1', title: 'What Lunavia Provides',
          blocks: [
            p('Lunavia offers AI-generated entertainment and self-reflection experiences, including Tarot Reflection, Zodiac Portrait and AI Guides. These experiences are designed to provide symbolic interpretation, perspective and personalized insights for entertainment purposes.'),
            p('Lunavia does not provide medical, legal, financial, psychological or other professional advice. Lunavia does not guarantee predictions, outcomes, decisions, relationships, health results, financial results or life events.'),
          ],
        },
        {
          n: '2', title: 'Your Account',
          blocks: [
            p('You may need an account to use paid features, save results, view account activity or add Gold Coins. You are responsible for keeping access to your email account secure and for activity under your Lunavia account.'),
            p('You agree to provide accurate information when creating or using your account. You may not use Lunavia for unlawful, harmful, abusive, fraudulent or misleading activity.'),
          ],
        },
        {
          n: '3', title: 'Eligibility',
          blocks: [
            p('You may not use Lunavia if you are under 13 years old. If you are under the age of majority in your location, you may use Lunavia only with permission from a parent or legal guardian. Purchases must be made only by a person authorized to use the selected payment method.'),
          ],
        },
        {
          n: '4', title: 'Gold Coins and Digital Content',
          blocks: [
            p('Gold Coins are a virtual consumable balance used only inside Lunavia to unlock digital content and AI interactive experiences. Gold Coins have no cash value, cannot be withdrawn, transferred, traded, resold or exchanged for money, and do not generate interest or earnings.'),
            p('Paid experiences may use Gold Coins. The required Gold Coins should be shown before you confirm a paid action. Once digital content, AI output or AI Guides access has been delivered, refund eligibility is governed by the Refund Policy.'),
          ],
        },
        {
          n: '5', title: 'AI-Generated Content',
          blocks: [
            p('Lunavia uses AI systems to generate content. AI-generated content may be incomplete, inaccurate or not suitable for every situation. You are responsible for how you interpret and use content from Lunavia.'),
            p('Do not rely on Lunavia as a substitute for professional advice. For medical, legal, financial, mental health or safety matters, consult a qualified professional or appropriate emergency service.'),
          ],
        },
        {
          n: '6', title: 'Payments',
          blocks: [
            p('Gold Coins can be purchased through a third-party checkout provider. Lunavia does not store full payment card numbers. Gold Coins are added only after payment is verified by our server-side systems.'),
            p('Payment details, Gold Coins rules and refund handling are described in the Payment Terms and Refund Policy.'),
          ],
        },
        {
          n: '7', title: 'Acceptable Use',
          blocks: [
            p('You agree not to misuse Lunavia, including by attempting to reverse engineer the service, interfere with security, abuse promotions or payment flows, scrape content, create fraudulent accounts, harass others, submit unlawful content or use Lunavia to request harmful instructions.'),
          ],
        },
        {
          n: '8', title: 'Changes and Availability',
          blocks: [
            p('We may update features, prices, Gold Coins packages, AI models, content formats or availability from time to time. We may suspend or limit access when needed for security, fraud prevention, maintenance, legal compliance or service integrity.'),
          ],
        },
        {
          n: '9', title: 'Account Deletion',
          blocks: [
            p('You may request account deletion through the available account controls or by contacting us. Some records may be retained when required for security, fraud prevention, payment, tax, dispute, accounting or legal purposes.'),
          ],
        },
        {
          n: '10', title: 'Contact',
          blocks: [
            p('If you have questions about these Terms, contact us at {support_email}.'),
          ],
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    privacy: {
      id: 'privacy',
      title: 'Privacy Policy',
      summary: 'What information Lunavia collects, how it is used and shared, how long it is kept, and how to make a privacy request.',
      intro: [
        p('This Privacy Policy explains how Lunavia collects, uses and protects information when you use our AI-powered self-reflection and entertainment platform.'),
      ],
      sections: [
        {
          n: '1', title: 'Information We Collect',
          blocks: [
            p('We may collect:'),
            ul([
              'Account information, such as email address and account identifiers.',
              'Authentication information, such as verification status and login records.',
              'Gold Coins and payment-related records, such as order number, package selected, amount, currency, payment status and receipt link if available.',
              'Product inputs you choose to provide, such as Tarot questions, selected topics, birth date for Zodiac Portrait, AI Guide messages and conversation context.',
              'Generated content, such as Tarot Reflections, Zodiac Portraits, AI Guide responses and saved history.',
              'Support messages you send to us.',
              'Technical information, such as device type, browser, approximate location derived from IP address, log data, error data and security events.',
              'Cookie or similar technology data used for essential functionality, security, analytics and product improvement.',
            ]),
            p('We do not store full payment card numbers. Payment card details are handled by a third-party checkout provider.'),
          ],
        },
        {
          n: '2', title: 'How We Use Information',
          blocks: [
            p('We use information to:'),
            ul([
              'Create, authenticate and maintain your account.',
              'Provide Tarot Reflection, Zodiac Portrait, AI Guides, Gold Coins, Account and billing features.',
              'Generate and save AI-powered entertainment and self-reflection content.',
              'Process purchases, verify payment status, add Gold Coins and handle refunds or disputes.',
              'Show account history, Top-up Records and Gold Coins Activity.',
              'Provide customer support.',
              'Improve safety, reliability, performance and user experience.',
              'Detect fraud, abuse, payment issues, security incidents and policy violations.',
              'Comply with legal, accounting, tax, dispute and regulatory obligations.',
            ]),
          ],
        },
        {
          n: '3', title: 'AI Processing',
          blocks: [
            p('Some inputs and conversation context may be processed by AI service providers to generate responses. We aim to send only the information needed to provide the requested experience.'),
            p('Payment metadata should not include Tarot questions, chat messages, birth dates, reports or AI analysis content.'),
          ],
        },
        {
          n: '4', title: 'Sharing Information',
          blocks: [
            p('We may share information with service providers that help us operate Lunavia, such as hosting providers, database providers, AI service providers, analytics providers, customer support tools and payment providers.'),
            p('We may also share information if required by law, to protect rights and safety, to prevent fraud or abuse, or in connection with a business transfer such as a merger, acquisition or asset sale.'),
            p('We do not sell your personal information as part of the core Lunavia service.'),
          ],
        },
        {
          n: '5', title: 'Cookies and Similar Technologies',
          blocks: [
            p('Lunavia may use cookies and similar technologies for login sessions, security, remembering preferences, analytics and improving the service. You can control cookies through your browser settings, but some features may not work correctly if essential cookies are disabled.'),
          ],
        },
        {
          n: '6', title: 'Data Retention',
          blocks: [
            p('We keep information for as long as needed to provide Lunavia, maintain account records, resolve disputes, enforce policies, prevent fraud, comply with legal obligations and support accounting or payment records.'),
            p('When an account is deleted, user-facing account content may be removed or de-identified, but some records may be retained when required for legal, payment, security, fraud prevention, accounting or dispute purposes.'),
          ],
        },
        {
          n: '7', title: 'Your Choices',
          blocks: [
            p('Depending on your location, you may have rights to access, correct, delete or request a copy of certain personal information. You can contact us at {support_email} to make a privacy request.'),
          ],
        },
        {
          n: '8', title: 'Security',
          blocks: [
            p('We use reasonable technical and organizational measures to protect information. No online service can guarantee absolute security.'),
          ],
        },
        {
          n: '9', title: 'Children',
          blocks: [
            p('Lunavia is not intended for children under 13. If you believe a child under 13 has provided personal information, contact us at {support_email}.'),
          ],
        },
        {
          n: '10', title: 'Contact',
          blocks: [
            p('For privacy questions or requests, contact {support_email}.'),
          ],
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    'payment-terms': {
      id: 'payment-terms',
      title: 'Payment Terms',
      summary: 'How Gold Coins, one-time purchases, checkout verification, AI Guides access and payment records work.',
      intro: [
        p('These Payment Terms explain how Gold Coins, checkout, digital content access and payment-related account activity work on Lunavia.'),
      ],
      sections: [
        {
          n: '1', title: 'Gold Coins',
          blocks: [
            p('Gold Coins are a virtual consumable balance used only inside Lunavia. Gold Coins can be used to unlock Tarot Reflections, Zodiac Portraits and AI Guide conversations.'),
            p('Gold Coins have no cash value. They cannot be withdrawn, transferred, traded, resold, exchanged for money or used outside Lunavia. Gold Coins do not generate interest, rewards, yield or earnings.'),
          ],
        },
        {
          n: '2', title: 'One-Time Purchases',
          blocks: [
            p('Lunavia offers one-time Gold Coins purchases. The package, price, currency and Gold Coins amount are shown before checkout.'),
            p('Lunavia does not offer subscriptions, automatic renewals or recurring billing in the first version.'),
          ],
        },
        {
          n: '3', title: 'Checkout and Payment Verification',
          blocks: [
            p('Payments are processed through a third-party checkout provider. Lunavia does not store full payment card numbers.'),
            p('Gold Coins are added only after payment is successfully verified by Lunavia server-side systems. A checkout success page or payment redirect does not by itself mean Gold Coins have been added.'),
            p('If payment verification is still processing, your account may show a processing status until verification is complete.'),
          ],
        },
        {
          n: '4', title: 'Using Gold Coins',
          blocks: [
            p('Before a paid action, Lunavia should show the required Gold Coins. A paid action may include:'),
            ul([
              'Single Card Tarot Reflection.',
              'Three Cards Tarot Reflection.',
              'Zodiac Portrait.',
              'AI Guides Monthly Access.',
              'AI Guides token overage after the included monthly amount is used.',
            ]),
            p('After Gold Coins are used to unlock delivered digital content or active AI Guides access, the transaction is generally final unless the Refund Policy applies.'),
          ],
        },
        {
          n: '5', title: 'AI Guides Monthly Access',
          blocks: [
            p('AI Guides Monthly Access is purchased with Gold Coins and lasts for 30 days. It unlocks conversations with available AI Guides during the access period and includes the stated amount of tokens for that period.'),
            p('If the included token amount is used, additional AI Guide messages may require Gold Coins based on token overage rules shown in the product. AI Guides Monthly Access does not automatically renew.'),
          ],
        },
        {
          n: '6', title: 'Payment Issues',
          blocks: [
            p('If a payment is canceled, fails, expires or is not completed, Gold Coins are not added.'),
            p('If a payment requires review, Gold Coins may not be added until the issue is resolved. Contact {support_email} with your Order No. if you need help.'),
          ],
        },
        {
          n: '7', title: 'Account Records',
          blocks: [
            p('You can review basic top-up and Gold Coins activity in your Account area. Some payment, fraud prevention, dispute, accounting and legal records may be retained even if account content is deleted.'),
          ],
        },
        {
          n: '8', title: 'Pricing Changes',
          blocks: [
            p('Gold Coins packages, prices, included amounts and feature costs may change over time. Changes do not affect Gold Coins already added to your account, but future purchases or paid actions may use updated pricing.'),
          ],
        },
        {
          n: '9', title: 'Contact',
          blocks: [
            p('For payment questions, contact {support_email}. Do not send full card numbers, passwords or verification codes by email.'),
          ],
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    'refund-policy': {
      id: 'refund-policy',
      title: 'Refund Policy',
      summary: 'How refund requests, Gold Coins reversals, failed generation and payment disputes are handled.',
      intro: [
        p('This Refund Policy explains how Lunavia handles refund requests, Gold Coins reversals, failed generation and payment disputes.'),
      ],
      sections: [
        {
          n: '1', title: 'Digital Nature of Gold Coins and AI Experiences',
          blocks: [
            p('Gold Coins are a virtual consumable balance used only inside Lunavia. Lunavia experiences are digital AI-generated entertainment and self-reflection content.'),
            p('Once Gold Coins are used and digital content or access has been delivered, the transaction is generally not refundable except where required by law or where this policy applies.'),
          ],
        },
        {
          n: '2', title: 'Failed AI Generation',
          blocks: [
            p('If a paid Tarot Reflection or Zodiac Portrait fails and Lunavia cannot provide a complete result through the normal AI flow or an approved fallback result, Lunavia should return the Gold Coins used for that failed experience to your Lunavia account.'),
            p('If Lunavia provides a complete fallback result, the experience is treated as delivered and Gold Coins are not automatically returned.'),
          ],
        },
        {
          n: '3', title: 'AI Guides Access Issues',
          blocks: [
            p('If Gold Coins are used to unlock AI Guides but access is not created due to a system error, Lunavia should either complete the access or return the Gold Coins used for that access.'),
            p('AI Guides messages that fail may show a Retry option. Failed retryable AI Guide messages do not create an additional charge.'),
          ],
        },
        {
          n: '4', title: 'Top-Up Refund Requests',
          blocks: [
            p('If you believe a Gold Coins purchase was duplicated, unauthorized, incorrect or not delivered, contact {support_email} with your Order No. We will review the request based on account records, payment status and Gold Coins activity.'),
            p('Refunds to the original payment method, when approved, may require reversal of the related Gold Coins. If those Gold Coins have already been used, your account may enter a negative balance or access to paid features may be limited until the issue is resolved.'),
          ],
        },
        {
          n: '5', title: 'Non-Refundable Situations',
          blocks: [
            p('Unless required by law, refunds are generally not provided for:'),
            ul([
              'Delivered Tarot Reflections.',
              'Delivered Zodiac Portraits.',
              'Active or used AI Guides Monthly Access.',
              'Gold Coins already used for digital content or AI interactions.',
              'Dissatisfaction with symbolic, entertainment or self-reflection content.',
              'User error, including choosing the wrong experience after a clear confirmation screen.',
            ]),
          ],
        },
        {
          n: '6', title: 'Payment Disputes and Chargebacks',
          blocks: [
            p('If a payment dispute or chargeback is opened, Lunavia may pause or reverse the related Gold Coins, limit paid feature access, preserve related records and review the account for security and fraud prevention.'),
          ],
        },
        {
          n: '7', title: 'How to Request Help',
          blocks: [
            p('Contact {support_email} and include:'),
            ul([
              'Your account email.',
              'Order No.',
              'Purchase date.',
              'Amount paid.',
              'A short description of the issue.',
            ]),
            p('Do not send full card numbers, passwords or verification codes by email.'),
          ],
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    'ai-disclaimer': {
      id: 'ai-disclaimer',
      title: 'AI Disclaimer',
      summary: 'What Lunavia is — and what it is not. AI content is for entertainment and self-reflection, never professional advice.',
      intro: [
        p('Lunavia provides AI-generated entertainment and self-reflection experiences only.'),
      ],
      sections: [
        {
          n: '1', title: 'No Professional Advice',
          blocks: [
            p('Content from Lunavia is not medical, legal, financial, psychological, mental health, career, relationship or other professional advice. You should not rely on Lunavia to make important decisions about health, safety, finances, legal matters or other serious personal matters.'),
          ],
        },
        {
          n: '2', title: 'No Guaranteed Predictions or Outcomes',
          blocks: [
            p('Lunavia does not predict the future, guarantee outcomes, confirm that an event will happen, promise relationship results, promise financial results or determine your destiny.'),
            p('Tarot Reflection uses symbolic card-based interpretation. Zodiac Portrait uses birth-date-based personality reflection. AI Guides provide conversational reflection. These experiences are for entertainment, perspective and self-reflection.'),
          ],
        },
        {
          n: '3', title: 'AI May Be Inaccurate',
          blocks: [
            p('AI-generated content may be incomplete, inaccurate, repetitive or not suitable for your situation. You are responsible for evaluating content and deciding how, or whether, to use it.'),
          ],
        },
        {
          n: '4', title: 'AI Guides Are Not Human Professionals',
          blocks: [
            p('AI Guides are AI characters, not human readers, therapists, doctors, lawyers, financial advisors or emergency responders.'),
          ],
        },
        {
          n: '5', title: 'Sensitive Situations',
          blocks: [
            p('If you are facing an emergency, immediate danger, a medical concern, a mental health crisis, a legal issue or a financial decision, contact qualified professionals or appropriate emergency services.'),
          ],
          tone: 'warning',
        },
        {
          n: '6', title: 'Contact',
          blocks: [
            p('If you see content that appears unsafe, misleading or inappropriate, contact {support_email}.'),
          ],
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    contact: {
      id: 'contact',
      title: 'Contact Us',
      summary: 'How to reach the Lunavia team, and what to include so we can help on the first reply.',
      noEffectiveDate: true,
      intro: [
        p('Need help with Lunavia?'),
        p('Email us at {support_email}.'),
      ],
      sections: [
        {
          n: '', title: 'What to include',
          blocks: [
            p('For account, Gold Coins, payment, refund or technical questions, please include:'),
            ul([
              'Your account email.',
              'Order No., if your question is about a payment or Gold Coins top-up.',
              'The page or feature where the issue happened.',
              'A short description of the issue.',
              'A screenshot if helpful.',
            ]),
          ],
        },
        {
          n: '', title: 'Please keep it safe',
          blocks: [
            p('Please do not send full card numbers, passwords, verification codes or other highly sensitive information by email.'),
          ],
          tone: 'warning',
        },
        {
          n: '', title: 'Faster routing',
          blocks: [
            p('For privacy requests, include "Privacy Request" in the subject line.'),
            p('For payment questions, include your Order No. so we can locate the correct record.'),
          ],
        },
      ],
    },
  };
})(window);
