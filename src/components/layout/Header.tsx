import React, { useState } from 'react';
import { Music, Moon, Sun, Share2, QrCode, LogOut, Shield } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { AdminLogin } from '../auth/AdminLogin';
import QRCode from 'qrcode';

interface HeaderProps {
  userName: string;
  isAdmin: boolean;
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
  onAdminLogin: (adminUser: { id: string; name: string; isAdmin: boolean }) => void;
  onLogout: () => void;
  totalSongs: number;
  totalVotes: number;
}

export const Header: React.FC<HeaderProps> = ({
  userName,
  isAdmin,
  theme,
  onThemeToggle,
  onAdminLogin,
  onLogout,
  totalSongs,
  totalVotes,
}) => {
  const [showShare, setShowShare] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [qrCode, setQrCode] = useState<string>('');

  const generateQR = async () => {
    try {
      const url = window.location.href;
      const qr = await QRCode.toDataURL(url, {
        width: 256,
        margin: 2,
        color: {
          dark: '#7C3AED',
          light: '#FFFFFF',
        },
      });
      setQrCode(qr);
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  const handleShare = async () => {
    await generateQR();
    setShowShare(true);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      // You could add a toast notification here
    } catch (error) {
      console.error('Failed to copy link:', error);
    }
  };

  return (
    <>
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                <Music className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  Música de Vacaciones
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Hola, {userName} {isAdmin && <span className="text-red-500 font-medium">(Admin)</span>}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!isAdmin && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowAdminLogin(true)}
                  title="Acceso de administrador"
                >
                  <Shield className="w-4 h-4" />
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onLogout}
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleShare}>
                <Share2 className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={onThemeToggle}>
                {theme === 'light' ? (
                  <Moon className="w-4 h-4" />
                ) : (
                  <Sun className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-6 mt-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <span className="font-medium">{totalSongs}</span>
              <span>canciones</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-medium">{totalVotes}</span>
              <span>votos totales</span>
            </div>
          </div>
        </div>
      </header>

      <Modal
        isOpen={showShare}
        onClose={() => setShowShare(false)}
        title="Compartir con tu Familia"
      >
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Comparte este enlace para que otros se unan a votar:
            </p>
            
            {qrCode && (
              <div className="flex justify-center mb-4">
                <img src={qrCode} alt="QR Code" className="rounded-lg" />
              </div>
            )}

            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 mb-4">
              <code className="text-sm text-gray-800 dark:text-gray-200 break-all">
                {window.location.href}
              </code>
            </div>

            <Button onClick={copyLink} className="w-full">
              Copiar Enlace
            </Button>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <QrCode className="w-4 h-4" />
              <span>Escanea el código QR o comparte el enlace</span>
            </div>
          </div>
        </div>
      </Modal>

      {showAdminLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full">
            <AdminLogin 
              onAdminLogin={(adminUser) => {
                onAdminLogin(adminUser);
                setShowAdminLogin(false);
              }}
            />
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="outline"
                onClick={() => setShowAdminLogin(false)}
                className="w-full"
              >
                Cancelar
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};