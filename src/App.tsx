import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import ContactsList from './components/ContactsList';
import ChatWindow from './components/ChatWindow';
import { User } from './types';

const AppContent: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [selectedContact, setSelectedContact] = useState<User | null>(null);
  const [isMobileView, setIsMobileView] = useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobileView(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (!user) {
    return isLogin ? (
      <Login onToggleRegister={() => setIsLogin(false)} />
    ) : (
      <Register onToggleLogin={() => setIsLogin(true)} />
    );
  }

  if (isMobileView) {
    return (
      <div className="h-screen bg-gray-100">
        {selectedContact ? (
          <ChatWindow
            selectedContact={selectedContact}
            onBack={() => setSelectedContact(null)}
          />
        ) : (
          <ContactsList
            onSelectContact={setSelectedContact}
            selectedContact={selectedContact}
          />
        )}
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-100 flex">
      <div className="w-1/3 border-r border-gray-200">
        <ContactsList
          onSelectContact={setSelectedContact}
          selectedContact={selectedContact}
        />
      </div>
      <div className="flex-1">
        {selectedContact ? (
          <ChatWindow
            selectedContact={selectedContact}
            onBack={() => setSelectedContact(null)}
          />
        ) : (
          <div className="h-full flex items-center justify-center bg-gray-50">
            <div className="text-center text-gray-500">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">💬</span>
              </div>
              <h2 className="text-xl font-semibold mb-2">Buddies Chat</h2>
              <p className="max-w-sm">
                Send and receive messages from your Buddies
                
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;