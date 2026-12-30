import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck, Mail, Phone, MapPin, FileCheck2, Lock } from 'lucide-react';
import { usePageMeta } from '../utils/seo';

const PAGE_CONTENT = {
  about: {
    title: 'हमारे बारे में (About Vayuora Media)',
    subtitle: 'विश्वसनीय, तेज़ और तथ्यपरक हिंदी पत्रकारिता — रांची, झारखंड',
    icon: ShieldCheck,
    sections: [
      {
        heading: 'हमारा परिचय',
        body: 'Vayuora Media (www.vayuora.com) रांची, झारखंड से संचालित एक स्वतंत्र और डिजिटल-प्रथम हिंदी समाचार पोर्टल है। हमारा मिशन झारखंड, उत्तर प्रदेश, बिहार और देश-दुनिया की प्रमुख घटनाओं को सटीक, संतुलित और सरल हिंदी भाषा में पाठकों तक पहुंचाना है।',
      },
      {
        heading: 'हम क्या कवर करते हैं',
        body: 'स्थानीय जिला समाचार (रांची, जमशेदपुर, धनबाद, बोकारो), राष्ट्रीय व अंतरराष्ट्रीय घटनाक्रम, राजनीति, अपराध व न्याय, खेल, मनोरंजन, सोशल व वायरल खबरें और विशेष डेटा पत्रकारिता के तहत "उत्तर प्रदेश 403 विधानसभा चुनाव डेटा हब" हमारी प्रमुख श्रेणियां हैं।',
      },
      {
        heading: 'संपादकीय नेतृत्व एवं संपर्क',
        body: 'किसी भी समाचार सुझाव, सुधार, विज्ञापन या आधिकारिक पत्राचार के लिए आप सीधे हमारे रांची न्यूज़ रूम से ईमेल (vayuoragst@gmail.com) या फ़ोन (+91 7033404615) पर संपर्क कर सकते हैं।',
      },
    ],
  },
  editorial: {
    title: 'संपादकीय नीति (Editorial Policy)',
    subtitle: 'निष्पक्षता, तथ्य-जांच और जवाबदेह पत्रकारिता के हमारे मानक',
    icon: FileCheck2,
    sections: [
      {
        heading: '1. तथ्य-जांच एवं स्रोत सत्यापन',
        body: 'Vayuora Media पर प्रकाशित प्रत्येक समाचार, विशेष रिपोर्ट और चुनावी आंकड़ा प्रकाशन से पूर्व कम से कम दो स्वतंत्र अथवा आधिकारिक स्रोतों से जांचा जाता है। विधायकों से संबंधित संपत्ति व आपराधिक मामलों के आंकड़े भारत निर्वाचन आयोग (ECI) के स्व-घोषित शपथपत्रों से लिए जाते हैं।',
      },
      {
        heading: '2. सुधार एवं स्पष्टीकरण नीति',
        body: 'यदि किसी प्रकाशित लेख या डेटा तालिका में कोई तथ्यात्मक त्रुटि पाई जाती है, तो हम उसे बिना छिपाए तुरंत सुधारते हैं और स्पष्ट रूप से "अपडेटेड" नोट जोड़ते हैं। पाठक त्रुटि की सूचना vayuoragst@gmail.com पर भेज सकते हैं।',
      },
      {
        heading: '3. विज्ञापन और संपादकीय स्वतंत्रता',
        body: 'प्रायोजित सामग्री या Google AdSense विज्ञापनों को संपादकीय खबरों से स्पष्ट रूप से अलग ("विज्ञापन स्थान" लेबल द्वारा) दर्शाया जाता है। किसी भी विज्ञापनदाता का हमारी समाचार रिपोर्टिंग पर कोई प्रभाव नहीं होता।',
      },
      {
        heading: '4. AI एवं डिजिटल सहायता प्रकटीकरण',
        body: 'डेटा संग्रह और ग्राफ़िक्स निर्माण में आधुनिक डिजिटल उपकरणों का उपयोग किया जा सकता है, किंतु अंतिम संपादन, शीर्षक चयन और तथ्य-सत्यापन सदैव मानव संपादकों की देखरेख में किया जाता है।',
      },
    ],
  },
  privacy: {
    title: 'गोपनीयता नीति (Privacy Policy)',
    subtitle: 'उपयोगकर्ता डेटा सुरक्षा, कुकीज़ एवं Google AdSense अनुपालन',
    icon: Lock,
    sections: [
      {
        heading: '1. हम कौन-सी जानकारी एकत्र करते हैं',
        body: 'Vayuora Media आपकी व्यक्तिगत पहचान से जुड़ी कोई जानकारी बिना आपकी सहमति के एकत्र नहीं करता। साइट के बेहतर संचालन के लिए मानक लॉग डेटा (जैसे ब्राउज़र प्रकार, डिवाइस स्क्रीन आकार और देखे गए पृष्ठ) स्वतः संसाधित हो सकते हैं।',
      },
      {
        heading: '2. कुकीज़ और Google AdSense विज्ञापन',
        body: 'यह वेबसाइट विज्ञापन दिखाने के लिए Google AdSense सहित तृतीय-पक्ष विज्ञापन सेवाओं का उपयोग कर सकती है। Google और इसके साझेदार आपकी पिछली वेबसाइट विज़िट के आधार पर प्रासंगिक विज्ञापन दिखाने हेतु कुकीज़ का उपयोग करते हैं। आप Google Ad Settings में जाकर वैयक्तिकृत विज्ञापनों से बाहर निकल सकते हैं।',
      },
      {
        heading: '3. बाहरी लिंक',
        body: 'हमारे समाचारों और साझा करने के विकल्पों में तृतीय-पक्ष वेबसाइटों (जैसे WhatsApp, Facebook, X या आधिकारिक सरकारी पोर्टल) के लिंक हो सकते हैं। उन साइटों की गोपनीयता नीतियों के लिए Vayuora Media उत्तरदायी नहीं है।',
      },
      {
        heading: '4. शिकायत व संपर्क अधिकारी',
        body: 'अपनी गोपनीयता या डेटा से संबंधित किसी भी प्रश्न के लिए कृपया ईमेल करें: vayuoragst@gmail.com | फ़ोन: +91 7033404615 | पता: रांची, झारखंड, भारत। अंतिम अद्यतन: 30 दिसंबर 2026।',
      },
    ],
  },
};

export default function LegalPage({ type = 'about' }) {
  const data = PAGE_CONTENT[type] || PAGE_CONTENT.about;
  const Icon = data.icon;

  usePageMeta({
    title: data.title,
    description: data.subtitle,
    canonicalPath: type === 'editorial' ? '/editorial-policy' : type === 'privacy' ? '/privacy-policy' : '/about',
  });

  return (
    <div className="max-w-[960px] mx-auto px-3 sm:px-4 py-6 sm:py-9">
      <nav aria-label="ब्रेडक्रम्ब" className="flex items-center gap-1.5 text-xs sm:text-[13px] text-gray-500 mb-4">
        <Link to="/" className="hover:text-brand-primary font-medium">
          होम
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-brand-primary">{data.title}</span>
      </nav>

      <article className="bg-white border border-brand-border rounded-2xl shadow-card overflow-hidden">
        <div className="bg-brand-primary text-white p-5 sm:p-7 flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{data.title}</h1>
            <p className="text-sm sm:text-base text-emerald-100 mt-1">{data.subtitle}</p>
          </div>
        </div>

        <div className="p-5 sm:p-8 space-y-6">
          {data.sections.map((sec) => (
            <section key={sec.heading} className="space-y-1.5">
              <h2 className="text-lg sm:text-xl font-extrabold text-brand-charcoal border-l-4 border-brand-primary pl-3">
                {sec.heading}
              </h2>
              <p className="text-[15.5px] sm:text-[16.5px] text-gray-700 leading-relaxed pl-4">
                {sec.body}
              </p>
            </section>
          ))}

          {/* Contact Card */}
          <div className="mt-6 bg-brand-surface border border-gray-200 rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-brand-primary shrink-0" />
              <a href="mailto:vayuoragst@gmail.com" className="font-bold text-gray-800 hover:text-brand-primary break-all">
                vayuoragst@gmail.com
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-brand-primary shrink-0" />
              <a href="tel:+917033404615" className="font-bold text-gray-800 hover:text-brand-primary num-tabular">
                +91 7033404615
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-brand-primary shrink-0" />
              <span className="font-bold text-gray-800">रांची, झारखंड</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-100 text-xs sm:text-sm font-bold">
            <Link to="/about" className="text-brand-primary hover:underline">
              About (हमारे बारे में)
            </Link>
            <span className="text-gray-300">•</span>
            <Link to="/editorial-policy" className="text-brand-primary hover:underline">
              Editorial Policy (संपादकीय नीति)
            </Link>
            <span className="text-gray-300">•</span>
            <Link to="/privacy-policy" className="text-brand-primary hover:underline">
              Privacy Policy (गोपनीयता नीति)
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
