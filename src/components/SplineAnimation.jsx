import React, { useState } from 'react';
import Spline from '@splinetool/react-spline';

export default function SplineAnimation({ scene, className = "", style = {} }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className={`spline-fallback ${className}`} style={{...style, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--card)', borderRadius: '1rem', border: '1px solid var(--sidebar-border)'}}>
        <div style={{textAlign: 'center', color: 'var(--muted)'}}>
          <div style={{fontSize: '2rem', marginBottom: '0.5rem'}}>🎨</div>
          <div style={{fontSize: '0.875rem'}}>3D Animation Unavailable</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`spline-container ${className}`} style={style}>
      <Spline 
        scene={scene}
        onLoad={() => console.log('Spline scene loaded')}
        onError={(error) => {
          console.error('Spline error:', error);
          setHasError(true);
        }}
      />
    </div>
  );
}