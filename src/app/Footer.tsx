import Image from 'next/image';
import { Search, User, ShoppingBag, Instagram } from "lucide-react";

const Footer: React.FC = () => {
    return (
        <footer className="bg-[#0D0D0D] py-24 text-[#F9F8F3] px-6">
         <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
            <div className="font-serif text-3xl uppercase tracking-widest font-bold mb-4">ISOI LUSEKA</div>
            <p className="text-[10px] uppercase tracking-[0.4em] opacity-40 mb-2 font-medium">Wildlife & Landscape Photographer</p>
            <p className="text-[10px] uppercase tracking-[0.4em] opacity-40 mb-12">Guernsey | Kenya</p>
            
            <div className="flex flex-wrap justify-center gap-8 text-[10px] uppercase tracking-[0.3em] font-light opacity-60 mb-12">
               <a href="#" className="hover:opacity-100 transition-opacity">Gallery</a>
               <a href="#" className="hover:opacity-100 transition-opacity">Fine Art Prints</a>
               <a href="#" className="hover:opacity-100 transition-opacity">About</a>
               <a href="#" className="hover:opacity-100 transition-opacity">Contact</a>
               <a href="#" className="flex items-center gap-2 hover:opacity-100 transition-opacity"><Instagram size={14} /> Instagram</a>
            </div>
            
            <div className="text-[8px] opacity-10 tracking-[0.2em] uppercase">© 2026 ISOI LUSEKA. ALL RIGHTS RESERVED.</div>
         </div>
      </footer>
    );
};

export default Footer;