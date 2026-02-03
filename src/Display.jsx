import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { io } from 'socket.io-client'
import './App.css'

const socket = io(window.location.origin);

export default function Display() {
    const [hearts, setHearts] = useState([])
    const nextId = useRef(0)

    useEffect(() => {
        socket.on('connect', () => {
            console.log('Display connected');
        });

        socket.on('receive-heart', (data) => {
            spawnHeart(data);
        });

        return () => {
            socket.off('connect');
            socket.off('receive-heart');
        }
    }, []);

    const spawnHeart = (data) => {
        const id = nextId.current++

        // Map normalized coordinates (0-1) back to screen dimensions
        // The mobile sends x/y relative to its viewport.
        // For the display, if we want it to look like it's coming from "below" or generic, 
        // we might want to override Y.
        // But let's respect the normalized X to keep horizontal position relative.
        const x = data.x * window.innerWidth;

        // Start from bottom of the screen if we want the "flying up" effect from the audience
        const y = window.innerHeight + 50;

        const newHeart = {
            id,
            x,
            y,
            scale: 1.5 + Math.random() * 1.0, // Bigger hearts on big screen
            rotation: -15 + Math.random() * 30,
            velocity: 1 + Math.random() * 0.5
        }

        setHearts(prev => {
            const next = [...prev, newHeart]
            if (next.length > 100) return next.slice(next.length - 100) // Allow more on big screen
            return next
        })
    };

    const removeHeart = (id) => {
        setHearts(prev => prev.filter(h => h.id !== id))
    }

    return (
        <div className="app-container display-mode">
            <div className="status-bar" style={{ top: 'unset', bottom: 20, right: 20, opacity: 0.5 }}>
                <div className="status-dot"></div>
                <span className="status-text">Listeing for Love...</span>
            </div>

            {/* No buttons, just the particles */}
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
                y: -100, // Fly all the way up off screen
                x: data.x + (Math.random() - 0.5) * 300,
                scale: data.scale,
            }}
            transition={{ duration: 4, ease: "easeOut" }} // Slower animation for big screen grandeur
            onAnimationComplete={onComplete}
            className="floating-heart"
        >
            ❤️
        </motion.div>
    )
}
