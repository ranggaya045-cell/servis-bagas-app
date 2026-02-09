"use client";
import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

export default function DashboardLayout({ children }) {
    const [isOpen, setIsOpen] = useState(true);
    const [admin, setAdmin] = useState(null);
    const router = useRouter();

    useEffect(() => {
        const savedAdmin = localStorage.getItem('admin');
        if (!savedAdmin) {
            router.push('/login');
        } else {
            setAdmin(JSON.parse(savedAdmin));
        }
    }, [router]);

    if (!admin) return null;

    return (
        <div style={{ minHeight: '100vh', background: 'var(--background)' }}>
            <Sidebar isOpen={isOpen} toggleSidebar={() => setIsOpen(!isOpen)} />

            <motion.main
                initial={false}
                animate={{
                    marginLeft: isOpen ? '320px' : '120px',
                    width: isOpen ? 'calc(100% - 340px)' : 'calc(100% - 140px)'
                }}
                transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                style={{
                    padding: '40px 20px',
                    minHeight: '100vh',
                    transition: 'margin 0.3s ease'
                }}
            >
                {children}
                <Footer />
            </motion.main>
        </div>
    );
}
