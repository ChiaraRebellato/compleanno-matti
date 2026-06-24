import React, { useState, useRef, useEffect } from 'react';
import Polaroid from './components/Polaroid';
import './index.css';

const slidesData = [
  {
    id: 2,
    topText: "27 Giugno... 📅",
    letterText: "Pasticcino, oggi fai un quarto di secolo + un anno. Sembra ieri che sei arrivata in classe e non mi hai parlato per un anno intero… Ho poi capito che il problema non ero io ma la società in generale.",
    imageUrl: "/images/1.png",
    bgColor: "linear-gradient(160deg, #FFE5DC 0%, #FECDD3 50%, #FDE0F0 100%)"
  },
  {
    id: 3,
    topText: "I nostri viaggi ✈️",
    letterText: "Sono quasi 9 anni di conoscenza pieni di bei momenti (per chi sa, a partire da 2 anni fa diciamo) e di viaggi ricchi di esperienze indimenticabili. Come quando abbiamo detto che mi avrebbero assunto da Google per avere il dolce gratis, o quando abbiamo visto sulla Hollywood Walk of Fame la stella di tuo cugino Michael. Per non parlare dei tulipani di Amsterdam… che abbiamo visto di legno e non veri, perché sennò saremmo state troppo fortunate",
    imageUrl: "/images/5.png",
    bgColor: "linear-gradient(160deg, #E8F5D0 0%, #D4EED4 50%, #C8EAE8 100%)"
  },
  {
    id: 4,
    topText: "Concerto e Brunch 🥑",
    letterText: "E a proposito di sfortuna… meno male che Harry Styles ha cantato Kiwi! Ah no, non l'ha cantat (RIP Kiwi)… Però dai, abbiamo avuto Cherry! No, aspetta, non siamo state fortunate neanche con quella… In compenso, però, abbiamo recuperato alla grande con i nostri giri da Rituals e quel brunch che mi sogno ancora la notte",
    imageUrl: "/images/4.png",
    bgColor: "linear-gradient(160deg, #D8F0F8 0%, #C8E8F0 50%, #D4D8F8 100%)"
  },
  {
    id: 5,
    topText: "Flusso di coscienza 📝",
    letterText: "Mi sono dilungata un po' in questo biglietto di auguri, ma sai che il mio flusso di coscienza mi porta sempre a dire tutto quello che penso e a tirare in mezzo i nostri bei ricordi, di cui mi fa sempre un sacco piacere parlare.",
    imageUrl: "/images/2.png",
    bgColor: "linear-gradient(160deg, #FFF3C0 0%, #FFE0A0 50%, #FFD4C0 100%)"
  }
];

function App() {
  const [activeSlide, setActiveSlide] = useState(1);
  const [hasPermission, setHasPermission] = useState(false);
  const activeSlideRef = useRef(1);
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const slides = container.querySelectorAll('.slide');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.dataset.slideId, 10);
            activeSlideRef.current = index;
            setActiveSlide(index);
          }
        });
      },
      {
        root: container,
        threshold: 0.6,
      }
    );

    slides.forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, []);

  const setupShakeListener = () => {
    let lastX = null, lastY = null, lastZ = null;
    let lastShakeTime = 0;
    const threshold = 12;
    const cooldown = 1000;

    const handleMotion = (event) => {
      const acc = event.acceleration?.x != null
        ? event.acceleration
        : event.accelerationIncludingGravity;

      if (!acc || acc.x == null) return;

      const currentX = acc.x;
      const currentY = acc.y;
      const currentZ = acc.z;

      if (lastX !== null) {
        const deltaX = Math.abs(lastX - currentX);
        const deltaY = Math.abs(lastY - currentY);
        const deltaZ = Math.abs(lastZ - currentZ);
        const total = deltaX + deltaY + deltaZ;
        const now = Date.now();

        if (total > threshold * 2 && now - lastShakeTime > cooldown) {
          lastShakeTime = now;
          window.dispatchEvent(new CustomEvent('polaroid-shake-event'));
        }
      }

      lastX = currentX;
      lastY = currentY;
      lastZ = currentZ;
    };

    window.addEventListener('devicemotion', handleMotion, true);
  };

  const handleTutorialTouch = () => {
    if (hasPermission) return;

    if (
      typeof DeviceMotionEvent !== 'undefined' &&
      typeof DeviceMotionEvent.requestPermission === 'function'
    ) {
      DeviceMotionEvent.requestPermission()
        .then((response) => {
          if (response === 'granted') setupShakeListener();
          setHasPermission(true);
        })
        .catch(() => setHasPermission(true));
    } else {
      setupShakeListener();
      setHasPermission(true);
    }
  };

  return (
    <div className="scroll-container" ref={scrollContainerRef}>

      <section
        className="slide tutorial-slide"
        data-slide-id="1"
        onTouchEnd={handleTutorialTouch}
      >
        <div className="tutorial-content">
          {!hasPermission ? (
            <p className="fade-in-text">Tocca lo schermo per iniziare</p>
          ) : (
            <>
            <div className='p-5'>
<p>Qualcuno ci ha preso gusto con i biglietti digitali: per il tuo 26esimo compleanno te ne meriti uno speciale</p>
              <div className="scroll-arrow">↓</div>
            </div>
              
            </>
          )}
        </div>
      </section>

      {slidesData.map((slide) => (
        <section
          key={slide.id}
          className="slide"
          data-slide-id={slide.id}
          style={{ background: slide.bgColor }}
        >
          <Polaroid
            topText={slide.topText}
            letterText={slide.letterText}
            imageUrl={slide.imageUrl}
            isFinal={false}
            activeSlideId={activeSlide}
            currentSlideId={slide.id}
          />
        </section>
      ))}

      <section
        className="slide final-slide"
        data-slide-id={slidesData.length + 2}
      >
        <Polaroid
          topText="Per concludere... ✨"
          letterText="Quindi, tantissimi auguri pasticcino!! ❤️"
          imageUrl="/images/6.png"
          isFinal={true}
          activeSlideId={activeSlide}
          currentSlideId={slidesData.length + 2}
        />
      </section>

    </div>
  );
}

export default App;