'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import styles from './chat.module.css';

type Result = {
  store: string;
  price: number;
  rating: string;
  reviews: number;
  link: string;
};

type Message = {
  id: string;
  role: 'user' | 'bot';
  text: string;
  results?: Result[];
};

export default function Chat() {
  const { user, loading, refreshUser } = useAuth();
  const router = useRouter();
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'bot',
      text: 'Hi there! I am PricePal. What product are you looking to buy today? I will search the web and find you the best deals.',
    }
  ]);
  const [input, setInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Authentication check
  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSearching]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    await refreshUser();
    router.push('/');
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isSearching) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsSearching(true);

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userMessage.text })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        text: data.message,
        results: data.results
      }]);
    } catch (err: any) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        text: `Sorry, I encountered an error: ${err.message}`
      }]);
    } finally {
      setIsSearching(false);
    }
  };

  if (loading || !user) return null; // Wait for Auth loading to complete before rendering chat

  return (
    <div className={styles.layout}>
      <header className={styles.navbar}>
        <div className={styles.brand}>PricePal</div>
        <div className={styles.authControls}>
          <span className={styles.userEmail}>{user.email}</span>
          <button onClick={handleLogout} className={`btn ${styles.logoutBtn}`}>Logout</button>
        </div>
      </header>
      
      <main className={styles.chatContainer}>
        <div className={styles.messageList}>
          {messages.map((msg) => (
            <div key={msg.id} className={`${styles.message} ${msg.role === 'user' ? styles.messageUser : styles.messageBot}`}>
              <div className={`${styles.bubble} ${msg.role === 'user' ? styles.bubbleUser : styles.bubbleBot}`}>
                <p>{msg.text}</p>
                
                {msg.results && msg.results.length > 0 && (
                  <div className={styles.tableWrapper}>
                    <table className={styles.compareTable}>
                      <thead>
                        <tr>
                          <th>Store Name</th>
                          <th>Price</th>
                          <th>Ratings</th>
                          <th>Reviews</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {msg.results.map((result, idx) => {
                          const isRecommended = idx === 0; // lowest price is sorted first
                          return (
                            <tr key={idx} className={isRecommended ? styles.recommendedRow : ''}>
                              <td>
                                {result.store}
                                {isRecommended && <span className={styles.recommendedBadge}>Recommended</span>}
                              </td>
                              <td className={styles.price}>₹{result.price.toLocaleString('en-IN')}</td>
                              <td>
                                <div className={styles.rating}>
                                  ★ {result.rating}
                                </div>
                              </td>
                              <td className={styles.reviews}>{result.reviews.toLocaleString()}</td>
                              <td>
                                <a href={result.link} target="_blank" rel="noopener noreferrer" className={styles.buyBtn}>
                                  View Item
                                </a>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isSearching && (
            <div className={`${styles.message} ${styles.messageBot}`}>
              <div className={`${styles.bubble} ${styles.bubbleBot}`}>
                <div className={styles.loadingDots}>
                  <div className={styles.dot}></div>
                  <div className={styles.dot}></div>
                  <div className={styles.dot}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSend} className={styles.inputArea}>
          <input 
            type="text" 
            className={styles.input} 
            placeholder="E.g., iPhone 15 Pro Max 256GB" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isSearching}
          />
          <button type="submit" className={styles.sendBtn} disabled={!input.trim() || isSearching}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </form>
      </main>
    </div>
  );
}
