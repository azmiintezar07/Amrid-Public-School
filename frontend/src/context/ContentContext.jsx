import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { fetchPublicContent } from '../services/api';

const ContentContext = createContext(null);

export const FALLBACK_CONTENT = {
  school_info: {
    name: 'AMRID PUBLIC SCHOOL',
    tagline: 'Building Knowledge, Character & a Bright Future',
    reg_number: '21111402026220114055',
    description:
      'Providing a holistic learning environment for child development. We combine high-quality academic training, strict discipline, standard moral values, and basic Islamic education within a safe, secure, and deeply caring setting.',
    about_title: 'Where Learning Meets Values, Discipline & Care',
    about_text:
      'AMRID PUBLIC SCHOOL, located at Fatma Nagar, Mandel, Baisi in Purnia, Bihar, was established in 2020 with a mission to deliver premier educational opportunities from Nursery to Class VIII.\n\nWe provide balanced trilingual academic learning in English, Hindi, and Urdu alongside foundational Islamic education. With separate residential hostels for boys and girls, round-the-clock CCTV surveillance, and a nutritious 3-time daily meal facility, our campus ensures a nurturing, secure environment where every child prospers.',
    show_leaders: true,
    logo_url: 'https://res.cloudinary.com/amadnbsn/image/upload/v1796394807/AMRID_PUBLIC_SCHOOL/media-1786798848541-655607772.jpg',
    school_timings: 'Mon – Sat: 8:00 AM – 2:00 PM',
    office_timings: 'Mon – Sat: 8:00 AM – 3:30 PM'
  },
  hero_section: {
    badge: 'Admissions Open 2026–27',
    title: 'AMRID PUBLIC SCHOOL',
    tagline: '“Building Knowledge, Character & a Bright Future”',
    description:
      'Offering premier education from Nursery to Class VIII in English, Hindi & Urdu with foundational Islamic Studies, separate residential hostels, 24/7 CCTV surveillance, and hygienic 3-time meals daily in Baisi, Purnia.',
    button1_text: 'Apply for Admission',
    button2_text: 'Explore Our School',
    button3_text: 'Contact Us',
    image_url: 'https://res.cloudinary.com/amadnbsn/image/upload/v1796394807/AMRID_PUBLIC_SCHOOL/hero-campus.jpg'
  },
  hero_carousel: [
    {
      id: 'hc-1',
      url: 'https://res.cloudinary.com/amadnbsn/image/upload/v1796394807/AMRID_PUBLIC_SCHOOL/hero-campus.jpg',
      title: 'Main Academic Campus'
    },
    {
      id: 'hc-2',
      url: 'https://res.cloudinary.com/amadnbsn/image/upload/v1796394810/AMRID_PUBLIC_SCHOOL/media-1790511334655-706360947.jpg',
      title: 'Interactive Modern Classrooms'
    },
    {
      id: 'hc-3',
      url: 'https://res.cloudinary.com/amadnbsn/image/upload/v1796394815/AMRID_PUBLIC_SCHOOL/school-hostel.jpg',
      title: 'Safe Boys & Girls Hostels'
    },
    {
      id: 'hc-4',
      url: 'https://res.cloudinary.com/amadnbsn/image/upload/v1796394806/AMRID_PUBLIC_SCHOOL/hero-campus-v2.jpg',
      title: 'Disciplined Learning Environment'
    }
  ],
  director_info: {
    name: 'Md Danish Raza',
    designation: 'Director',
    phone: '+91 8434149789',
    photo_url: 'https://res.cloudinary.com/amadnbsn/image/upload/v1796394810/AMRID_PUBLIC_SCHOOL/media-1792261300626-676650058.png',
    message:
      'We established AMRID PUBLIC SCHOOL with a steadfast vision: to provide premier, value-grounded, and accessible education to families across Bihar.'
  },
  principal_info: {
    name: 'Md Noorain Raza',
    designation: 'Principal',
    phone: '+91 9693264161',
    photo_url: 'https://res.cloudinary.com/amadnbsn/image/upload/v1796394812/AMRID_PUBLIC_SCHOOL/media-1792261312421-147960302.png',
    message:
      'True academic excellence emerges when educators, students, and parents collaborate with shared purpose.'
  },
  contact_settings: {
    address: 'Fatma Nagar, Mandel, Baisi, Purnia, Bihar',
    google_maps_embed: 'https://www.google.com/maps?q=25.85635,87.76090&z=15&output=embed',
    google_maps_directions: 'https://www.google.com/maps/dir/?api=1&destination=25.85635,87.76090',
    phone: '+91 8434149789',
    director_phone: '+91 8434149789',
    principal_phone: '+91 9693264161',
    email: 'azmiintezar0523@gmail.com',
    whatsapp: '8434149789'
  },
  social_media: {
    instagram: 'https://instagram.com/a.p.s.',
    facebook: 'https://facebook.com/amridpublicschool',
    youtube: 'https://youtube.com/@amridpublicschool',
    whatsapp: '8434149789'
  },
  facilities: [],
  faculty_staff: [],
  hostel_info: {
    image_url: 'https://res.cloudinary.com/amadnbsn/image/upload/v1796394815/AMRID_PUBLIC_SCHOOL/school-hostel.jpg',
    bullets: []
  },
  notices: [],
  events: [],
  gallery: []
};

export function ContentProvider({ children }) {
  const [content, setContent] = useState(FALLBACK_CONTENT);
  const [loading, setLoading] = useState(true);
  const lastFetchedAtRef = useRef(0);
  const fetchSeqRef = useRef(0);
  const inFlightRef = useRef(null);

  const refreshContent = useCallback(async ({ force = false } = {}) => {
    const now = Date.now();
    if (!force && inFlightRef.current) {
      return inFlightRef.current;
    }
    if (!force && now - lastFetchedAtRef.current < 1500) {
      return null;
    }

    const seq = ++fetchSeqRef.current;
    const task = (async () => {
      try {
        const data = await fetchPublicContent();
        if (data && typeof data === 'object' && seq === fetchSeqRef.current) {
          lastFetchedAtRef.current = Date.now();
          setContent((prev) => ({ ...prev, ...data }));
        }
      } catch (err) {
        console.warn('Using fallback content:', err.message);
      } finally {
        if (inFlightRef.current === task) {
          inFlightRef.current = null;
        }
        setLoading(false);
      }
    })();

    inFlightRef.current = task;
    return task;
  }, []);

  useEffect(() => {
    refreshContent({ force: true });

    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('aps_content_sync');
        channel.onmessage = () => {
          refreshContent({ force: true });
        };
      }
    } catch {}

    const onStorage = (e) => {
      if (e.key === 'aps_content_updated_at') {
        refreshContent({ force: true });
      }
    };
    const onFocus = () => {
      refreshContent();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshContent();
      }
    };

    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (channel) channel.close();
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [refreshContent]);

  return (
    <ContentContext.Provider value={{ content, setContent, loading, refreshContent }}>
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used within ContentProvider');
  return ctx;
}
