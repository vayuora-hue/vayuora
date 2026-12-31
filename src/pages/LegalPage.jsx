import React from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  FileCheck2,
  Lock,
  Building2,
} from 'lucide-react';
import { usePageMeta } from '../utils/seo';
import { ORG_META } from '../data/orgMeta';

const EMAILS_LIST = ORG_META.emails.join(' / ');

const PAGE_CONTENT = {
  about: {
    title: `हमारे बारे में (About ${ORG_META.brand})`,
    subtitle: `${ORG_META.entity} • विश्वसनीय, तेज़ और तथ्यपरक हिंदी पत्रकारिता`,
    icon: ShieldCheck,
    sections: [
      {
        heading: 'हमारा परिचय',
        body: `${ORG_META.brand} (${ORG_META.domain}) रांची, झारखंड से संचालित एक स्वतंत्र हिंदी डिजिटल समाचार पोर्टल है, जिसका स्वामित्व एवं संचालन ${ORG_META.entity} (MSME Udyam पंजीकरण: ${ORG_META.udyamNumber}) द्वारा किया जाता है।`,
      },
      {
        heading: 'संपादक एवं स्वामित्व (Ownership & Editor)',
        body: `प्रोप्राइटर एवं संपादक (Proprietor & Editor): ${ORG_META.proprietorEditorHi}। हमारा उद्देश्य झारखंड, उत्तर प्रदेश, बिहार और देश-दुनिया की प्रमुख घटनाओं को सटीक, निष्पक्ष और सरल हिंदी भाषा में पाठकों तक पहुंचाना है।`,
      },
      {
        heading: 'हम क्या कवर करते हैं',
        body: 'स्थानीय जिला समाचार (रांची, जमशेदपुर, धनबाद, बोकारो), राष्ट्रीय व अंतरराष्ट्रीय घटनाक्रम, राजनीति, अपराध व न्याय, खेल, मनोरंजन, बाज़ार व वित्त, और विशेष डेटा पत्रकारिता के तहत "उत्तर प्रदेश 403 विधानसभा चुनाव डेटा हब" हमारी प्रमुख श्रेणियां हैं।',
      },
      {
        heading: 'पंजीकृत कार्यालय एवं संपर्क',
        body: `पता: ${ORG_META.addressHi} (${ORG_META.addressEn})। ईमेल: ${EMAILS_LIST} | फ़ोन: ${ORG_META.phone}।`,
      },
    ],
  },
  editorial: {
    title: 'संपादकीय नीति (Editorial Policy)',
    subtitle: `निष्पक्षता, तथ्य-जांच और जवाबदेह पत्रकारिता • प्रभावी तिथि: ${ORG_META.effectiveDateHi}`,
    icon: FileCheck2,
    sections: [
      {
        heading: '1. तथ्य-जांच एवं स्रोत सत्यापन',
        body: `${ORG_META.brand} (${ORG_META.entity}) पर प्रकाशित प्रत्येक समाचार, विशेष रिपोर्ट और चुनावी आंकड़ा प्रकाशन से पूर्व आधिकारिक स्रोतों से जांचा जाता है। विधायकों से संबंधित संपत्ति व आपराधिक मामलों के आंकड़े भारत निर्वाचन आयोग (ECI) के सार्वजनिक स्व-घोषित शपथपत्रों पर आधारित हैं।`,
      },
      {
        heading: '2. सुधार एवं स्पष्टीकरण नीति',
        body: `यदि किसी प्रकाशित लेख या डेटा तालिका में कोई तथ्यात्मक त्रुटि पाई जाती है, तो हम उसे बिना छिपाए तुरंत सुधारते हैं। पाठक त्रुटि की सूचना सीधे ${ORG_META.emails[0]} या ${ORG_META.emails[1]} पर भेज सकते हैं।`,
      },
      {
        heading: '3. विज्ञापन और संपादकीय स्वतंत्रता',
        body: 'प्रायोजित सामग्री या Google AdSense विज्ञापनों को संपादकीय खबरों से स्पष्ट रूप से अलग ("विज्ञापन स्थान" लेबल द्वारा) दर्शाया जाता है। किसी भी विज्ञापनदाता का हमारी समाचार रिपोर्टिंग पर कोई प्रभाव नहीं होता।',
      },
      {
        heading: '4. शिकायत एवं संपादकीय संपर्क',
        body: `संपादक / शिकायत निवारण अधिकारी: ${ORG_META.proprietorEditorHi} | ${ORG_META.entity} (${ORG_META.udyamNumber}) | फ़ोन: ${ORG_META.phone} | प्रभावी तिथि: ${ORG_META.effectiveDateHi} (${ORG_META.effectiveDateEn})।`,
      },
    ],
  },
  privacy: {
    title: 'गोपनीयता नीति (Privacy Policy)',
    subtitle: `उपयोगकर्ता डेटा सुरक्षा, कुकीज़ एवं Google AdSense अनुपालन • प्रभावी: ${ORG_META.effectiveDateHi}`,
    icon: Lock,
    sections: [
      {
        heading: '1. डेटा नियंत्रक (Data Controller)',
        body: `यह वेबसाइट ${ORG_META.domain} (${ORG_META.brand}) का संचालन ${ORG_META.entity} (MSME पंजीकरण: ${ORG_META.udyamNumber}) द्वारा किया जाता है, जिसके प्रोप्राइटर एवं संपादक ${ORG_META.proprietorEditorEn} हैं।`,
      },
      {
        heading: '2. कुकीज़ और Google AdSense विज्ञापन',
        body: 'यह वेबसाइट विज्ञापन दिखाने के लिए Google AdSense सहित तृतीय-पक्ष विज्ञापन सेवाओं का उपयोग कर सकती है। Google और इसके साझेदार आपकी पिछली वेबसाइट विज़िट के आधार पर प्रासंगिक विज्ञापन दिखाने हेतु कुकीज़ का उपयोग करते हैं। आप Google Ad Settings में जाकर वैयक्तिकृत विज्ञापनों से बाहर निकल सकते हैं।',
      },
      {
        heading: '3. बाहरी लिंक व स्थानीय स्टोरेज',
        body: 'वेबसाइट आपके चयनित मौसम शहर को केवल आपके ब्राउज़र के localStorage में सहेजती है। बाहरी वेबसाइटों (जैसे WhatsApp, Facebook, X या आधिकारिक सरकारी पोर्टल) की गोपनीयता नीतियों के लिए हम उत्तरदायी नहीं हैं।',
      },
      {
        heading: '4. शिकायत व संपर्क अधिकारी',
        body: `अपनी गोपनीयता या डेटा से संबंधित किसी भी प्रश्न के लिए कृपया संपर्क करें: ${ORG_META.proprietorEditorHi} | ईमेल: ${EMAILS_LIST} | फ़ोन: ${ORG_META.phone} | पता: ${ORG_META.addressHi}। प्रभावी तिथि: ${ORG_META.effectiveDateHi} (${ORG_META.effectiveDateEn})।`,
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
    canonicalPath:
      type === 'editorial'
        ? '/editorial-policy'
        : type === 'privacy'
        ? '/privacy-policy'
        : '/about',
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
          {/* Canonical Entity & Registration Strip */}
          <div className="bg-brand-primary-light/60 border border-brand-primary/20 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-[13px]">
            <div>
              <p className="text-gray-500 font-semibold flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-brand-primary" /> Legal Entity
              </p>
              <p className="font-extrabold text-brand-charcoal mt-0.5">{ORG_META.entity}</p>
            </div>
            <div>
              <p className="text-gray-500 font-semibold">Proprietor &amp; Editor</p>
              <p className="font-extrabold text-brand-charcoal mt-0.5">{ORG_META.proprietorEditorEn}</p>
            </div>
            <div>
              <p className="text-gray-500 font-semibold">MSME Udyam Registration</p>
              <p className="font-extrabold text-brand-primary num-tabular mt-0.5">{ORG_META.udyamNumber}</p>
            </div>
          </div>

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

          {/* Full Contact Card */}
          <div className="mt-6 bg-brand-surface border border-gray-200 rounded-xl p-4 sm:p-5 space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-brand-primary shrink-0 mt-1" />
              <div>
                <p className="font-bold text-gray-900">{ORG_META.addressHi}</p>
                <p className="text-xs text-gray-500 mt-0.5">{ORG_META.addressEn}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-gray-200">
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                <div className="flex flex-col gap-0.5">
                  {ORG_META.emails.map((email) => (
                    <a
                      key={email}
                      href={`mailto:${email}`}
                      className="font-bold text-gray-800 hover:text-brand-primary break-all"
                    >
                      {email}
                    </a>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-primary shrink-0" />
                <a
                  href={`tel:${ORG_META.phone.replace(/\s+/g, '')}`}
                  className="font-bold text-gray-800 hover:text-brand-primary num-tabular"
                >
                  {ORG_META.phone}
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100 text-xs sm:text-sm font-bold">
            <div className="flex flex-wrap gap-3">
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
            <span className="text-xs font-medium text-gray-500">
              Effective: {ORG_META.effectiveDateEn}
            </span>
          </div>
        </div>
      </article>
    </div>
  );
}
