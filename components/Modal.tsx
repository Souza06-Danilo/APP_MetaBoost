import React, { useEffect, useRef } from 'react';

interface ModalProps {
  children: React.ReactNode;
  onClose: () => void;
}

export const Modal: React.FC<ModalProps> = ({ children, onClose }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-light/80 dark:bg-dark/80 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <div
        ref={modalRef}
        className="bg-light dark:bg-dark rounded-2xl shadow-light-convex dark:shadow-dark-convex p-6 md:p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        {children}
      </div>
    </div>
  );
};