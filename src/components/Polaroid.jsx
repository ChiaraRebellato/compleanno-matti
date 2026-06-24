import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import '../index.css';

const Polaroid = ({ topText, letterText, imageUrl, isFinal, activeSlideId, currentSlideId }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const isRevealedRef = useRef(false);
  const activeSlideRef = useRef(activeSlideId);
  const cardRef = useRef(null);

  useEffect(() => {
    activeSlideRef.current = activeSlideId;
  }, [activeSlideId]);

  const triggerConfetti = () => {
    const duration = 3 * 1000;
    const end = Date.now() + duration;
    (function frame() {
      confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0 } });
      confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    }());
  };

  const executeRevealSequence = useCallback(() => {
    if (isRevealedRef.current) return;

    // Aggiunge la classe shake, la rimuove dopo l'animazione
    setIsShaking(true);
    setTimeout(() => {
      setIsShaking(false);

      // Rivela la foto dopo lo shake
      isRevealedRef.current = true;
      setIsRevealed(true);

      if (isFinal) triggerConfetti();

      // Gira sul retro dopo 2.5s
      setTimeout(() => setIsFlipped(true), 2500);
    }, 600); // durata dello shake

  }, [isFinal]);

  useEffect(() => {
    const handlePhysicalShake = () => {
      if (activeSlideRef.current === currentSlideId) {
        executeRevealSequence();
      }
    };

    window.addEventListener('polaroid-shake-event', handlePhysicalShake);
    return () => window.removeEventListener('polaroid-shake-event', handlePhysicalShake);
  }, [currentSlideId, executeRevealSequence]);

  return (
    <div
      className="flip-container"
      onClick={() => isRevealed && setIsFlipped(!isFlipped)}
    >
      <div
        ref={cardRef}
        className={`polaroid-card-inner ${isFlipped ? 'flipped' : ''} ${isShaking ? 'polaroid-shaking' : ''}`}
      >
        {/* FRONTE */}
        <div className="polaroid-front">
          <div className="polaroid-image-container">
            <img
              src={imageUrl}
              alt="Memory"
              className={`polaroid-img ${isRevealed ? 'revealed' : 'hidden'}`}
            />
            {!isRevealed && (
              <div className="polaroid-overlay">
                <p>Shake to reveal</p>
              </div>
            )}
          </div>
        </div>

        {/* RETRO */}
        <div className="polaroid-back">
          <div className="letter-content">{letterText}</div>
        </div>
      </div>
    </div>
  );
};

export default Polaroid;