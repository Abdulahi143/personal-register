import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Slides.css';

function Slides() {
    const navigate = useNavigate();
    const [current, setCurrent] = useState(0);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalSrc, setModalSrc] = useState('');
    const [modalAlt, setModalAlt] = useState('');

    // Slide data (oförändrad)
    const slides = [
        {
            id: 'slide1',
            title: 'PERSONAL REGISTER',
            subtitle: 'Grupp 14',
            content: 'Abdulahi, Asmar, Said, Nur, Karem och Ömer',
            image: 'slide-images/employee_management_system.webp',
            imageCredit: 'Bildkälla: © Irene Puzankova / iStock'
        },
        {
            id: 'slide2',
            title: 'VAD ÄR PERSONALREGISTER?',
            bullets: [
                'Hanterar upp till 500 000 “arbetsmyror” (personalposter)',
                'CRUD-funktioner: Lägg till, uppdatera, ta bort, sök',
                'Automatisk rensning av gamla poster (efter 2 veckor)',
                'Dataminne i RAM med UPS för persistens (ingen databas)',
                'Skalbart för framtida “arbetsbin”'
            ],
        },
        {
            id: 'slide3',
            title: 'KRAVLISTA OCH USE CASE DIAGRAM',
            bullets: [
                'Hantera ett personalregister för över 500 000 arbetsmyror.',
                'Lägga till, ta bort, söka och uppdatera personalinformation (CRUD).',
                'Registrera arbetsmyror med skyddsskor som en obligatorisk del.',
                'Automatiskt ta bort arbetsmyror efter en livslängd på två veckor (senare simulerat som 1 minut).',
                'Ingen användning av RDBMS på grund av säkerhetsrisker.',
                'Användning av RAM-minne för datalagring med konstant UPS.',
                'Systemet ska vara skalbart och enkelt att utöka för att inkludera arbetsbin i framtiden.'
            ],
            image: 'slide-images/use_case_diagram.png',
        },
        {
            id: 'slide4',
            title: 'VÅR ARBETSPROCESS',
            bullets: [
                'CRUD: Lägga till, Söka, Uppdatera, Ta bort.',
                'Automatisering: Rensning av personal (Livslängd).',
                'Persistens: Data ska sparas och laddas vid uppstart.',
                'Validering: Kontroll av obligatoriska fält (Skyddsskor).'
            ],
            image: 'slide-images/sprintar.webp',
        },
        {
            id: 'slide5',
            title: 'USER STORIES (DETALJER)',
            numberedBullets: [
                'Lägga till personal: Som personalansvarig vill jag kunna lägga till en ny arbetsmyra med ID, namn, roll och skyddsskor.',
                'Söka efter personal: Som personalansvarig vill jag kunna söka efter en arbetsmyra med ID.',
                'Uppdatera personal: Som personalansvarig vill jag kunna uppdatera en arbetsmyras information.',
                'Rensning av personal (Simulering): Som personalansvarig vill jag att gamla arbetsmyror rensas bort efter 1 vecka.',
                'Data persistens: Som personalansvarig vill jag att personaldata sparas till en fil och laddas vid uppstart.'
            ],
            image: 'slide-images/user_stories_details.png',
        },
        {
            id: 'slide7',
            title: 'APIE I PROGRAMMET: ABSTRAKTION & INTERFACE',
            twoColumnTiled: [
                { title: 'Abstraktion (Syfte)', content: 'Dölja komplexa implementeringsdetaljer och visa endast nödvändig funktionalitet.' },
                { title: 'Interface-Kontrakt', content: 'IWorkerRepository definierar det formella API:et (Upsert, Search, Delete) som konsumenter måste följa.' }
            ],
            image: 'slide-images/abstraction.png'
        },
        {
            id: 'slide8',
            title: 'APIE I PROGRAMMET: POLYMORFISM (Via Interface)',
            tiles: [
                { icon: 'fa-sitemap', title: 'Syfte', content: 'Möjliggöra att olika klasser kan hanteras av samma gränssnitt (Interface).' },
                { icon: 'fa-ant', title: 'Implementation', content: 'InMemoryWorkerRepository implementerar IWorkerRepository, och kan ersättas av t.ex. SqlWorkerRepository.' },
                { icon: 'fa-cogs', title: 'Exempel', content: 'Controllers kan arbeta mot IWorkerRepository oavsett implementation.' }
            ],
            image: 'slide-images/Polymorphism.png'
        },
        {
            id: 'slide9',
            title: 'APIE I PROGRAMMET: INKAPSLING & ARV',
            twoColumnTiled: [
                { title: 'Inkapsling', bullets: ['Worker (record): immutabel', 'InMemoryWorkerRepository döljer ConcurrentDictionary'] },
                { title: 'Arv', bullets: ['BackgroundService: BirthService, ReaperService, SnapshotService'] }
            ],
            image: 'slide-images/Encapsulation.png'
        },
        {
            id: 'slide10',
            title: 'CRUD-ALGORITMER OCH DATASTRUKTURER',
            bullets: [
                "Huvuddatastruktur: ConcurrentDictionary (Hashmap).",
                "Upsert: O(1).",
                "TryGet: O(1).",
                "Search: O(n)."
            ],
            image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1600&auto=format&fit=crop&ixlib=rb-4.0.3&s=11223344556677889900aabbccddeeff'
        },
        {
            id: 'slide11',
            title: 'CRUD-ALGORITMER OCH DATASTRUKTURER',
            table: [
                { datastructure: 'Hashmap (Vald)', advantage: 'Extremt snabb sökning/insertion via nyckel.', disadvantage: 'Sökning utan nyckel är O(n).' },
                { datastructure: 'TreeMap (Sorted Dictionary)', advantage: 'Alltid sorterad.', disadvantage: 'Sökning/Insertion är O(log n).' },
                { datastructure: 'ArrayList (List<T>)', advantage: 'Enkel att implementera.', disadvantage: 'Sökning/Insertion är O(n).' }
            ],
            note: 'Vi valde Hashmap för att optimera det viktigaste kravet: Hantering av över 500 000 enheter med snabb ID-baserad åtkomst (O(1)).',
        },
        {
            id: 'slide12',
            title: 'DESIGNMÖNSTER & SOLID',
            twoColumnTiled: [
                { title: 'Designmönster', bullets: ['Repository Pattern', 'Singleton Pattern'] },
                { title: 'SOLID-Principer', bullets: ['SRP', 'DIP'] }
            ],
        },
        {
            id: 'slide13',
            title: 'SAMMANFATTNING OCH FRAMTID',
            bullets: [
                'Prestanda (O(1) ID-sökning).',
                'Säkerhet (Inget RDBMS).',
                'Persistens (Snapshot Store).',
                'Simulering (Livslängd, Födelse/Död).',
                'FutureBeeRepository och förbättrad sökning.'
            ],
            image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1600&auto=format&fit=crop&ixlib=rb-4.0.3&s=abcdef1234567890fedcba0987654321'
        },
        // Alternativ med mer formell/teknisk ton:
        {
            id: 'slide14',
            title: 'Praktisk lösning: Live-Demonstration',
            bullets: [
                'Nu går vi från teori till praktik.',
                'Vi demonstrerar systemets funktionalitet i en live-miljö.',
                'Fokus ligger på CRUD-operationer och automatiserad simulering (födelse/död).'
            ],
            // Lägger den längre meningen som en enkel textparagraf för att följa upp punkterna
            content: 'Vi ser systemet exekvera i realtid och hantera data persistensen.',
            image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1600&auto=format&fit=crop&ixlib=rb-4.0.3&s=123abc456def789ghi012jkl345mno67',
            imageCredit: 'Alla illustrationsbilder är genererade med Gemini AI.' // NY EGENDOM
        }
    ];

    const slide = slides[current] || {};

    // Navigation
    const nextSlide = () => {
        if (current < slides.length - 1) setCurrent((c) => c + 1);
        else navigate('/crud-operations');
    };
    const prevSlide = () => { if (current > 0) setCurrent((c) => c - 1); };
    const goTo = (i) => setCurrent(i);

    // Modal handlers
    const openModal = (src, alt = '') => {
        setModalSrc(src);
        setModalAlt(alt);
        setIsModalOpen(true);
        document.body.style.overflow = 'hidden';
    };
    const closeModal = () => {
        setIsModalOpen(false);
        setModalSrc('');
        setModalAlt('');
        document.body.style.overflow = '';
    };

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape' && isModalOpen) closeModal(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isModalOpen]);

    // Bestäm layout: två-kolumn om slide.image finns
    const hasImage = Boolean(slide.image);

    return (
        <div className="slide-container">
            <div className={`slide-inner ${hasImage ? 'two-column' : 'one-column'}`}>

                {/* LEFT / TEXT PANEL */}
                <div className={`slide-panel ${hasImage ? 'panel-two' : 'panel-full'}`}>
                    <div className="slide-header">
                        <h2 className="slide-title">{slide.title}</h2>
                        {slide.subtitle && <div className="subtitle">{slide.subtitle}</div>}
                        <div className="slide-meta">Slide {current + 1}/{slides.length}</div>
                    </div>

                    <div className="slide-body">
                        {slide.content && <p className="lead">{slide.content}</p>}

                        {slide.bullets && (
                            <ul className="basic-bullets">
                                {slide.bullets.map((b, i) => <li key={i}>{b}</li>)}
                            </ul>
                        )}

                        {slide.numberedBullets && (
                            <ol className="numbered-bullets">
                                {slide.numberedBullets.map((b, i) => <li key={i}>{b}</li>)}
                            </ol>
                        )}

                        {slide.twoColumnTiled && (
                            <div className="two-column tiled">
                                {slide.twoColumnTiled.map((c, i) => (
                                    <div key={i} className="tile-block">
                                        <h4>{c.title}</h4>
                                        {c.content && <p>{c.content}</p>}
                                        {c.bullets && <ul>{c.bullets.map((x, j) => <li key={j}>{x}</li>)}</ul>}
                                    </div>
                                ))}
                            </div>
                        )}

                        {slide.tiles && (
                            <div className="tiled-content">
                                {slide.tiles.map((t, i) => (
                                    <div key={i} className="tile">
                                        <div className="icon"><i className={`fa-solid ${t.icon}`}></i></div>
                                        <h4>{t.title}</h4>
                                        <p>{t.content}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {slide.table && (
                            <div className="table-layout">
                                <table>
                                    <thead>
                                    <tr>
                                        <th>Datastruktur</th><th>Fördel</th><th>Nackdel</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {slide.table.map((r, i) => (
                                        <tr key={i}>
                                            <td>{r.datastructure}</td>
                                            <td>{r.advantage}</td>
                                            <td>{r.disadvantage}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                                {slide.note && <p className="note">{slide.note}</p>}
                            </div>
                        )}
                    </div>

                    <div className="slide-controls">
                        <div className="left-controls">
                            <button className="btn btn-ghost" onClick={() => navigate('/crud-operations')}>Hoppa över</button>
                        </div>
                        <div className="pager">
                            <button className="btn btn-secondary" onClick={prevSlide} disabled={current === 0}>Föregående</button>
                            <button className="btn btn-primary" onClick={nextSlide}>{current === slides.length - 1 ? 'Gå till Personalregister' : 'Nästa'}</button>
                        </div>
                    </div>

                    <div className="dots">
                        {slides.map((_, i) => (
                            <button key={i} className={`dot ${i === current ? 'active' : ''}`} onClick={() => goTo(i)} aria-label={`Gå till slide ${i + 1}`}></button>
                        ))}
                    </div>
                </div>

                {/* RIGHT / IMAGE PANEL (endast vid hasImage) */}
                {hasImage && (
                    <div className="slide-media">
                        <div className="img-wrapper">
                            <img
                                src={slide.image}
                                alt={slide.title || 'Slide image'}
                                className="slide-img"
                                onClick={() => openModal(slide.image, slide.title)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') openModal(slide.image, slide.title); }}
                            />
                        </div>
                        {slide.imageCredit && <div className="image-credit">{slide.imageCredit}</div>}
                    </div>
                )}

            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="image-modal__overlay" onClick={closeModal} role="dialog" aria-modal="true" aria-label="Bildförhandsvisning">
                    <div className="image-modal__content" onClick={(e) => e.stopPropagation()}>
                        <button className="image-modal__close" onClick={closeModal} aria-label="Stäng bild">✕</button>
                        <img src={modalSrc} alt={modalAlt} className="image-modal__img" />
                        {modalAlt && <div className="image-modal__caption">{modalAlt}</div>}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Slides;