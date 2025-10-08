import React from 'react';

export const FireIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="url(#fireGradient)" 
        className="w-5 h-5"
        {...props}
    >
        <defs>
            <linearGradient id="fireGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#FBBF24', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#F97316', stopOpacity: 1 }} />
            </linearGradient>
        </defs>
        <path 
            d="M12 2C8.13 2 5 5.13 5 9c0 4.27 4.43 8.43 6.23 9.7.4.28.94.28 1.34 0C14.57 17.43 19 13.27 19 9c0-3.87-3.13-7-7-7zm0 11c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"
        />
        <path 
            d="M12 2c-1.02 0-1.95.42-2.65 1.12.3.05.6.1.9.18 1.61.42 2.94 1.76 3.35 3.37.1.39.18.79.2 1.2.36-.08.7-.2 1-.36C15.82 5.58 14.05 3.5 12 2zm-1.5 9c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5z"
        />
    </svg>
);