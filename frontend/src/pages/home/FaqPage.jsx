import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown, MessageSquare, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { publicApi } from '../../services/publicApi';
import '../styles/faq.css';

export default function FaqPage() {
  const { t, i18n } = useTranslation();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const loadFaqs = async () => {
      try {
        const data = await publicApi.getFaqs();
        setFaqs(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load FAQs:', err);
      } finally {
        setLoading(false);
      }
    };
    loadFaqs();
  }, [i18n.language]);

  const filteredFaqs = useMemo(() => {
    return faqs.filter(faq => {
      const q = search.toLowerCase();
      return !search || faq.question.toLowerCase().includes(q) || faq.answer.toLowerCase().includes(q) || faq.category?.toLowerCase().includes(q);
    });
  }, [faqs, search]);

  const categories = useMemo(() => {
    const cats = [...new Set(filteredFaqs.map(f => f.category || 'General'))];
    return cats.sort();
  }, [filteredFaqs]);

  return (
    <div className="faq-page-wrapper">
      <div className="faq-header">
        <div className="faq-badge">
          <MessageSquare size={16} /> {t('faq.badge')}
        </div>
        <h1 className="faq-title">
          {t('faq.title')}
        </h1>
        <p className="faq-subtitle">
          {t('faq.subtitle')}
        </p>
        
        <div className="faq-search-wrapper">
          <Search className="faq-search-icon" size={20} />
          <input 
            type="text" 
            placeholder={t('faq.searchPlaceholder')}
            className="faq-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="faq-loading">
          <div className="faq-spinner"></div>
          {t('faq.loading')}
        </div>
      ) : filteredFaqs.length > 0 ? (
        <div className="faq-content">
          {categories.map(category => {
            const categoryFaqs = filteredFaqs.filter(f => (f.category || 'General') === category);
            if (categoryFaqs.length === 0) return null;
            
            return (
              <div key={category} className="faq-category">
                <h2 className="faq-category-title">
                  <HelpCircle className="faq-category-icon" size={24} /> {category}
                </h2>
                <div className="faq-list">
                  {categoryFaqs.map((faq) => (
                    <div 
                      key={faq.id} 
                      className={`faq-item ${expandedId === faq.id ? 'expanded' : ''}`}
                    >
                      <button
                        onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
                        className="faq-question"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown 
                          className="faq-chevron"
                          size={20} 
                        />
                      </button>
                      <AnimatePresence>
                        {expandedId === faq.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="faq-answer-container"
                          >
                            <div className="faq-answer">
                              {faq.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="faq-empty">
          <HelpCircle size={48} className="faq-empty-icon" />
          <h3>{t('faq.emptyTitle')}</h3>
          <p>{t('faq.emptyText')}</p>
          <button onClick={() => setSearch('')} className="faq-clear-btn">
            {t('faq.clearSearch')}
          </button>
        </div>
      )}
    </div>
  );
}
