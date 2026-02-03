import { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { io } from 'socket.io-client'
import './App.css'

// Connect to the same host that served the page
const socket = io(window.location.origin);

export default function Controller() {
    const [hearts, setHearts] = useState([])
    const [count, setCount] = useState(0)
    const nextId = useRef(0)

    useEffect(() => {
        socket.on('connect', () => {
            console.log('Controller connected to server');
        });
        return () => {
            socket.off('connect');
        }
    }, []);

    const addHeart = useCallback((e) => {
        // If e is passed directly (click on container)
        let x = e.clientX || window.innerWidth / 2
        let y = e.clientY || window.innerHeight / 2

        // If simulating from button with specific coordinates passed in custom object
        if (e.customX !== undefined) {
            x = e.customX
            y = e.customY
        }

        // Emit event to server for the Display to pick up
        // We send normalized coordinates (0-1) so Display can scale to its own size
        socket.emit('send-heart', {
            x: x / window.innerWidth,
            y: y / window.innerHeight,
            timestamp: Date.now()
        });

        const id = nextId.current++

        const newHeart = {
            id,
            x,
            y,
            scale: 0.8 + Math.random() * 0.4,
            rotation: -15 + Math.random() * 30,
            velocity: 1 + Math.random()
        }

        // Performance: Limit number of hearts in state to prevent lag if spammed
        setHearts(prev => {
            const next = [...prev, newHeart]
            if (next.length > 50) return next.slice(next.length - 50)
            return next
        })
        setCount(c => c + 1)
    }, [])

    const removeHeart = useCallback((id) => {
        setHearts(prev => prev.filter(h => h.id !== id))
    }, [])

    return (
        <div className="app-container" onClick={addHeart}>
            <div className="status-bar">
                <div className="status-dot"></div>
                <span className="status-text">CONNECTED</span>
            </div>

            <div className="content">
                <div className="counter-container">
                    <div className="counter-label">Hearts Sent</div>
                    <div className="counter-value">{count.toLocaleString()}</div>
                </div>

                <div className="heart-button-wrapper">
                    <div className="ripple"></div>
                    <div className="ripple"></div>
                    <button
                        className="heart-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            const rect = e.currentTarget.getBoundingClientRect();
                            const centerX = rect.left + rect.width / 2;
                            const centerY = rect.top + rect.height / 2;
                            // Trigger multiple for effect
                            addHeart({ customX: centerX, customY: centerY });
                            // Small delay for a second one to make it feel organic
                            setTimeout(() => {
                                addHeart({
                                    customX: centerX + (Math.random() - 0.5) * 20,
                                    customY: centerY + (Math.random() - 0.5) * 20
                                });
                            }, 50)
                        }}
                    >
                        ❤️
                    </button>
                </div>

                <p className="instruction">Tap to send love to the screen</p>
            </div>

            <div className="particles-layer">
                <AnimatePresence>
                    {hearts.map(heart => (
                        <FloatingHeart key={heart.id} data={heart} onComplete={() => removeHeart(heart.id)} />
                    ))}
                </AnimatePresence>
            </div>
        </div>
    )
}

function FloatingHeart({ data, onComplete }) {
    return (
        <motion.div
            initial={{ opacity: 1, x: data.x - window.innerWidth / 2, y: data.y - window.innerHeight / 2, scale: 0, rotate: data.rotation }}
            style={{
                left: 0,
                top: 0,
                x: data.x,
                y: data.y
            }}
            animate={{
                opacity: [1, 1, 0],
                y: data.y - 400 * data.velocity,
                x: data.x + (Math.random() - 0.5) * 150,
                scale: data.scale,
            }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            onAnimationComplete={onComplete}
            className="floating-heart"
        >
            ❤️
        </motion.div>
    )
}
