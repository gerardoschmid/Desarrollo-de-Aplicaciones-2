import React from 'react';
import { Link } from 'react-router-dom';
import {
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  MapPin,
  Phone,
  Mail,
  Clock,
  CreditCard,
  Wifi,
  Car,
  Coffee,
  Heart,
  Globe,
  Shield,
  Award,
  Users,
  Star,
  ChevronRight,
  Send,
  ChevronDown,
  CheckCircle
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { title: 'Sobre Nosotros', href: '#about' },
    { title: 'Habitaciones', href: '#habitaciones' },
    { title: 'Servicios Elite', href: '#servicios' },
    { title: 'Galería Visual', href: '#galeria' },
    { title: 'Contacto VIP', href: '#contacto' }
  ];

  const services = [
    { title: 'Spa & Wellness', href: '#servicios' },
    { title: 'Gastronomía', href: '#servicios' },
    { title: 'Fitness Club', href: '#servicios' },
    { title: 'Eventos Reales', href: '#servicios' },
    { title: 'Concierge 24/7', href: '#servicios' }
  ];

  const policies = [
    { title: 'Privacidad', href: '#privacy' },
    { title: 'Términos', href: '#terms' },
    { title: 'Cancelación', href: '#cancellation' },
    { title: 'Soporte FAQ', href: '#faq' }
  ];

  const contactInfo = [
    { icon: MapPin, text: 'Av. 23 de enero, Barinas' },
    { icon: Phone, text: '+58 414 568 1706' },
    { icon: Mail, text: 'hotelvaryna54@gmail.com' }
  ];

  const amenities = [
    { icon: Wifi, label: 'WiFi' },
    { icon: Car, label: 'Valet Elite' },
    { icon: Coffee, label: 'Brunch' },
    { icon: Shield, label: 'Certificado' }
  ];

  return (
    <footer className="bg-slate-950 text-white relative overflow-hidden group">
      {/* Newsletter Section - High Impact Redesign */}
      <div className="relative py-24 border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 opacity-50" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-5xl mx-auto bg-white/5 backdrop-blur-3xl rounded-[3rem] p-12 md:p-20 border border-white/10 shadow-2xl overflow-hidden relative group/news">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 group-hover/news:bg-blue-600/30 transition-colors" />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <Badge className="bg-blue-600 text-white border-0 px-4 py-1 mb-6 font-black uppercase tracking-widest text-[10px]">
                  Newsletter Elite
                </Badge>
                <h3 className="text-4xl md:text-5xl font-black mb-6 tracking-tight leading-tight uppercase">
                  Acceso <span className="text-blue-500">Exclusivo</span> a Privilege
                </h3>
                <p className="text-slate-400 font-medium text-lg leading-relaxed">
                  Únase a nuestro círculo íntimo y reciba beneficios prioritarios, ofertas secretas y un 15% de cortesía en su próxima suite.
                </p>
              </div>

              <div className="space-y-6">
                <div className="relative group/input">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within/input:text-blue-500 transition-colors" />
                  <Input
                    type="email"
                    placeholder="Su correo corporativo o personal"
                    className="h-20 pl-16 rounded-2xl bg-white/5 border-white/10 text-white placeholder-slate-500 focus:ring-blue-500/20 focus:border-blue-500/30 text-lg transition-all"
                  />
                </div>
                <Button className="w-full h-20 bg-white text-slate-950 hover:bg-blue-600 hover:text-white transition-all rounded-2xl font-black uppercase tracking-[0.2em] text-sm shadow-xl active:scale-95">
                  Suscribirse Ahora
                </Button>
                <p className="text-[10px] text-slate-500 text-center font-bold uppercase tracking-widest">
                  Respetamos su privacidad. Cancele en cualquier momento.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-6 lg:px-12 py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-16 lg:gap-24">
          {/* Hotel Info */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                <span className="text-white font-black text-3xl">I</span>
              </div>
              <div className="tracking-tighter">
                <h3 className="text-3xl font-black uppercase">Hotel Indigo</h3>
                <p className="text-blue-500 text-xs font-black tracking-[0.3em] uppercase">Barinas</p>
              </div>
            </div>

            <p className="text-slate-400 text-lg font-medium mb-10 leading-relaxed max-w-md">
              Redefiniendo el concepto de hospitalidad urbana y familiar en Venezuela.
              Sinfonía perfecta entre arquitectura moderna, confort supremo y un legado de servicio impecable.
            </p>

            {/* Awards & Rating */}
            <div className="flex items-center gap-8 mb-12">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-500 fill-amber-500" />
                  ))}
                </div>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Luxury Certified</span>
              </div>
              <div className="h-10 w-[1px] bg-white/10" />
              <div className="flex items-center gap-3">
                <Award className="w-8 h-8 text-blue-500 opacity-60" />
                <span className="text-sm font-bold text-slate-300">Barinas</span>
              </div>
            </div>

            {/* Social Media - Modern High Contrast */}
            <div className="flex items-center gap-5">
              {[
                { icon: Facebook, color: 'hover:bg-[#1877F2]' },
                { icon: Instagram, color: 'hover:bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]' },
                { icon: Twitter, color: 'hover:bg-[#1DA1F2]' },
                { icon: Youtube, color: 'hover:bg-[#FF0000]' }
              ].map((social, idx) => (
                <a
                  key={idx}
                  href="#"
                  className={`w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center transition-all duration-300 ${social.color} hover:scale-110 active:scale-95 group/soc`}
                >
                  <social.icon className="w-5 h-5 text-slate-400 group-hover/soc:text-white group-hover/soc:scale-110 transition-all" />
                </a>
              ))}
            </div>
          </div>

          {/* Links Sections */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-12">
            <div>
              <h4 className="text-xs font-black text-white uppercase tracking-[0.2em] mb-10 flex items-center gap-3">
                <span className="w-4 h-[2px] bg-blue-600" /> Navegación
              </h4>
              <ul className="space-y-6">
                {quickLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      to={link.href}
                      className="text-slate-400 hover:text-white transition-all text-sm font-bold uppercase tracking-widest flex items-center group/link"
                    >
                      <ChevronRight className="w-0 h-3 group-hover/link:w-4 transition-all opacity-0 group-hover/link:opacity-100 text-blue-500" />
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-black text-white uppercase tracking-[0.2em] mb-10 flex items-center gap-3">
                <span className="w-4 h-[2px] bg-blue-600" /> Suites
              </h4>
              <ul className="space-y-6">
                {['Royal Suite', 'Master Deluxe', 'Executive', 'Pool View'].map((item, index) => (
                  <li key={index}>
                    <Link
                      to="#habitaciones"
                      className="text-slate-400 hover:text-white transition-all text-sm font-bold uppercase tracking-widest flex items-center group/link"
                    >
                      <ChevronRight className="w-0 h-3 group-hover/link:w-4 transition-all opacity-0 group-hover/link:opacity-100 text-blue-500" />
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-black text-white uppercase tracking-[0.2em] mb-10 flex items-center gap-3">
                <span className="w-4 h-[2px] bg-blue-600" /> Contacto
              </h4>
              <ul className="space-y-8">
                {contactInfo.map((info, index) => (
                  <li key={index} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                      <info.icon className="w-4 h-4 text-blue-500" />
                    </div>
                    <span className="text-sm font-medium text-slate-400 leading-tight pt-1">{info.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Brand Bar / Amenities */}
        <div className="mt-24 pt-10 border-t border-white/5">
          <div className="flex flex-wrap items-center justify-between gap-10">
            <div className="flex flex-wrap gap-10">
              {amenities.map((amenity, index) => (
                <div key={index} className="flex items-center gap-3 group/am">
                  <div className="w-10 h-10 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center group-hover/am:border-blue-500/50 transition-all">
                    <amenity.icon className="w-4 h-4 text-slate-500 group-hover/am:text-blue-500 transition-colors" />
                  </div>
                  <span className="text-[10px] font-black text-slate-500 group-hover/am:text-slate-300 transition-colors uppercase tracking-[0.2em]">{amenity.label}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-6">
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Global Partners</span>
              <div className="flex gap-4 opacity-30 hover:opacity-100 transition-opacity">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="w-12 h-6 bg-white/10 rounded-sm" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="bg-slate-950 border-t border-white/5 relative z-10">
        <div className="container mx-auto px-6 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">
              © {currentYear} Indigo Management Group. All Rights Reserved.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-8 text-[10px] font-black uppercase tracking-widest text-slate-500">
              <a href="#" className="hover:text-blue-500 transition-colors text-md">Software Desarrollado por estudiantes Ingenieria en Informatica - UNELLEZ - VPDS 8vo Semestre</a>
              <div className="h-4 w-[1px] bg-white/5 mx-2" />
              <div className="flex items-center gap-3 text-slate-400">
                <Globe className="w-3 h-3 text-blue-600" />
                <span>Venezuela</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10">
                <Shield className="w-3 h-3 text-emerald-500" />
                <span className="text-emerald-500/80">INDIGO HOTEL</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Accents */}
      <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-y-1/2" />
    </footer>
  );
};

export default Footer;
