import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, ChevronRight, ArrowLeft, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { publicApi } from '../../services/publicApi';
import { Link } from 'react-router-dom';

export default function Chatbot() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [faqs, setFaqs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [view, setView] = useState('home'); // 'home', 'category', 'question', 'contact'
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && faqs.length === 0) {
      loadFaqs();
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, view]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadFaqs = async () => {
    try {
      const data = await publicApi.getFaqs();
      setFaqs(data);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(data.map(faq => faq.category))].filter(Boolean);
      setCategories(uniqueCategories);

      setChatHistory([
        {
          type: 'bot',
          text: t('chatbot.welcome', 'Hello! How can I help you today? Please select a topic below:')
        }
      ]);
    } catch (error) {
      console.error('Failed to load FAQs for chatbot', error);
      setChatHistory([
        {
          type: 'bot',
          text: t('chatbot.error', 'Sorry, I am having trouble connecting right now. Please try again later or visit our contact page.')
        }
      ]);
    }
  };

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
    setChatHistory(prev => [
      ...prev,
      { type: 'user', text: category },
      { type: 'bot', text: t('chatbot.categoryPrompt', 'Here are some common questions about this topic:') }
    ]);
    setView('category');
  };

  const handleQuestionClick = (faq) => {
    setChatHistory(prev => [
      ...prev,
      { type: 'user', text: faq.question },
      { type: 'bot', text: faq.answer }
    ]);
    setView('question');
  };

  const handleBackToHome = () => {
    setChatHistory(prev => [
      ...prev,
      { type: 'bot', text: t('chatbot.welcome', 'Hello! How can I help you today? Please select a topic below:') }
    ]);
    setView('home');
    setSelectedCategory(null);
  };

  const handleContactSupport = () => {
    setChatHistory(prev => [
      ...prev,
      { type: 'user', text: t('chatbot.needMoreHelp', 'I need more help') },
      { type: 'bot', text: t('chatbot.contactPrompt', 'You can leave a message for our support team or visit our contact page.') }
    ]);
    setView('contact');
  };

  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = inputText.trim();
    setInputText('');
    setChatHistory(prev => [...prev, { type: 'user', text: userMsg }]);

    const lowerQuery = userMsg.toLowerCase();
    
    if (lowerQuery.match(/^(hi|hello|hey|greetings|selam|ሰላም)/)) {
      setTimeout(() => {
        setChatHistory(prev => [
          ...prev,
          { type: 'bot', text: t('chatbot.welcome', 'Hello! How can I help you today? Please select a topic below:') }
        ]);
        setView('home');
      }, 500);
      return;
    }

    // Site Knowledge matching
    const siteKnowledge = [
      { key: 'vacancies', url: '/vacancies', keywords: ['vacancy', 'vacancies', 'job', 'jobs', 'work', 'hire', 'ስራ', 'ክፍት የስራ ቦታ', 'ቅጥር'] },
      { key: 'internships', url: '/internships', keywords: ['intern', 'internship', 'ልምምድ', 'ኢንተርንሺፕ'] },
      { key: 'products', url: '/products', keywords: ['product', 'products', 'software', 'app', 'ምርት', 'ምርቶች'] },
      { key: 'services', url: '/services', keywords: ['service', 'services', 'consult', 'አገልግሎት', 'አገልግሎቶች'] },
      { key: 'courses', url: '/courses', keywords: ['course', 'courses', 'training', 'learn', 'ትምህርት', 'ስልጠና'] },
      { key: 'events', url: '/events', keywords: ['event', 'events', 'ክስተት', 'ክስተቶች'] },
      { key: 'tenders', url: '/tenders', keywords: ['tender', 'tenders', 'bid', 'ጨረታ', 'ጨረታዎች'] },
      { key: 'news', url: '/news', keywords: ['news', 'blog', 'update', 'ዜና'] }
    ];

    let matchedKnowledge = null;
    for (const kb of siteKnowledge) {
      if (kb.keywords.some(kw => lowerQuery.includes(kw))) {
        matchedKnowledge = kb;
        break;
      }
    }

    if (matchedKnowledge) {
      setTimeout(() => {
        setChatHistory(prev => [
          ...prev,
          { type: 'bot', text: t(`chatbot.siteKnowledge.${matchedKnowledge.key}`, `You can find information about this here:`), link: matchedKnowledge.url }
        ]);
        setView('searchResult');
      }, 600);
      return;
    }

    // FAQ matching
    const matches = faqs.filter(faq => 
      faq.question?.toLowerCase().includes(lowerQuery) || 
      faq.answer?.toLowerCase().includes(lowerQuery) ||
      faq.category?.toLowerCase().includes(lowerQuery)
    );

    setTimeout(() => {
      if (matches.length > 0) {
        setChatHistory(prev => [
          ...prev,
          { type: 'bot', text: matches[0].answer }
        ]);
        setView('searchResult');
      } else {
        setChatHistory(prev => [
          ...prev,
          { type: 'bot', text: t('chatbot.noMatch', 'I could not find a specific answer for that. You can browse our categories below or leave a message for support.') }
        ]);
        setView('home');
      }
    }, 600);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: '#ff8a00',
          color: 'white',
          border: 'none',
          boxShadow: '0 4px 20px rgba(255, 138, 0, 0.4)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          transition: 'transform 0.2s',
        }}
        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        <MessageSquare size={28} />
      </button>
    );
  }

  const categoryFaqs = faqs.filter(f => f.category === selectedCategory);

  return (
    <div style={{
      position: 'fixed',
      bottom: '90px',
      right: '24px',
      width: '360px',
      height: '500px',
      background: '#fff',
      borderRadius: '16px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 9999,
      overflow: 'hidden',
      border: '1px solid #e2e8f0',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: '#030359',
        color: '#fff',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: '10px',
            height: '10px',
            background: '#22c55e',
            borderRadius: '50%',
            boxShadow: '0 0 0 2px rgba(34,197,94,0.3)'
          }} />
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>{t('chatbot.title', 'gCODE Support')}</h3>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex' }}
        >
          <X size={20} />
        </button>
      </div>

      {/* Chat Area */}
      <div style={{
        flex: 1,
        padding: '20px',
        overflowY: 'auto',
        background: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        {chatHistory.map((msg, idx) => (
          <div key={idx} style={{
            alignSelf: msg.type === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '85%',
            background: msg.type === 'user' ? '#ff8a00' : '#ffffff',
            color: msg.type === 'user' ? '#fff' : '#1e293b',
            padding: '12px 16px',
            borderRadius: msg.type === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            fontSize: '0.9rem',
            lineHeight: 1.5,
            border: msg.type === 'bot' ? '1px solid #e2e8f0' : 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: 8
          }}>
            <span>{msg.text}</span>
            {msg.link && (
              <Link to={msg.link} onClick={() => setIsOpen(false)} style={{
                background: '#030359',
                color: '#fff',
                padding: '8px 12px',
                borderRadius: '6px',
                textAlign: 'center',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.8rem',
                alignSelf: 'flex-start'
              }}>
                Visit Page <ChevronRight size={14} style={{ display: 'inline', verticalAlign: 'middle' }}/>
              </Link>
            )}
          </div>
        ))}
        
        {/* Dynamic Options based on view */}
        {view === 'home' && categories.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => handleCategoryClick(cat)}
                style={{
                  background: '#fff',
                  border: '1px solid #cbd5e1',
                  padding: '10px 16px',
                  borderRadius: '20px',
                  color: '#030359',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.2s'
                }}
                onMouseOver={e => { e.currentTarget.style.borderColor = '#ff8a00'; e.currentTarget.style.color = '#ff8a00'; }}
                onMouseOut={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.color = '#030359'; }}
              >
                {cat}
                <ChevronRight size={16} />
              </button>
            ))}
            <button
              onClick={handleContactSupport}
              style={{
                background: 'rgba(255,138,0,0.1)',
                border: '1px dashed #ff8a00',
                padding: '10px 16px',
                borderRadius: '20px',
                color: '#ff8a00',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                marginTop: 8
              }}
            >
              {t('chatbot.needMoreHelp', 'I need more help')}
            </button>
          </div>
        )}

        {view === 'category' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            {categoryFaqs.map(faq => (
              <button
                key={faq.id}
                onClick={() => handleQuestionClick(faq)}
                style={{
                  background: '#fff',
                  border: '1px solid #cbd5e1',
                  padding: '10px 16px',
                  borderRadius: '12px',
                  color: '#030359',
                  fontSize: '0.85rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseOver={e => e.currentTarget.style.borderColor = '#ff8a00'}
                onMouseOut={e => e.currentTarget.style.borderColor = '#cbd5e1'}
              >
                {faq.question}
              </button>
            ))}
          </div>
        )}

        {view === 'contact' && (
          <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Link to="/contact" style={{
              background: '#030359',
              color: '#fff',
              padding: '12px',
              borderRadius: '8px',
              textAlign: 'center',
              textDecoration: 'none',
              fontSize: '0.9rem',
              fontWeight: 600
            }}>
              {t('chatbot.goToContact', 'Go to Contact Page')}
            </Link>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Footer controls & Input */}
      <div style={{
        padding: '12px 20px',
        borderTop: '1px solid #e2e8f0',
        background: '#fff',
        display: 'flex',
        flexDirection: 'column',
        gap: 8
      }}>
        <form 
          onSubmit={handleSendMessage}
          style={{
            display: 'flex',
            alignItems: 'center',
            background: '#f8fafc',
            border: '1px solid #cbd5e1',
            borderRadius: '24px',
            padding: '4px 8px'
          }}
        >
          <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder={t('chatbot.typeMessage', 'Type your question...')}
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              padding: '8px 12px',
              fontSize: '0.9rem',
              color: '#030359',
              outline: 'none'
            }}
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            style={{
              background: inputText.trim() ? '#ff8a00' : '#cbd5e1',
              border: 'none',
              width: 32,
              height: 32,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              cursor: inputText.trim() ? 'pointer' : 'default',
              transition: 'background 0.2s'
            }}
          >
            <Send size={16} style={{ marginLeft: 2 }} />
          </button>
        </form>

        {(view === 'category' || view === 'question' || view === 'contact' || view === 'searchResult') && (
          <button
            onClick={handleBackToHome}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#64748b',
              fontSize: '0.85rem',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              alignSelf: 'flex-start',
              padding: '4px 0'
            }}
          >
            <ArrowLeft size={16} />
            {t('chatbot.startOver', 'Start Over')}
          </button>
        )}
      </div>
    </div>
  );
}
