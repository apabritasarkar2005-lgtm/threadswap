import React, { useState } from 'react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import {
  Recycle,
  PlusCircle,
  Calculator,
  MapPin,
  Repeat,
  ShieldCheck,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  Menu,
  X
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, onOpenCreate, onOpenAuth, mySwapsCount }) {
  const { user, isAuthenticated, isAdmin, logout, demoLogin } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('explore')}>
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
              <Recycle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-xl font-extrabold tracking-tight text-stone-900">ThreadSwap</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold tracking-wide">
                  Eco Barter
                </span>
              </div>
              <p className="text-[11px] text-stone-500 hidden sm:block -mt-0.5">Sustainable Clothing Exchange Marketplace</p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('explore')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'explore'
                  ? 'bg-emerald-50 text-emerald-700 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              Explore Wardrobes
            </button>

            <button
              onClick={() => setActiveTab('calculator')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'calculator'
                  ? 'bg-emerald-50 text-emerald-700 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              <Calculator className="w-4 h-4 text-emerald-600" />
              <span>Fair Value Calculator</span>
            </button>

            <button
              onClick={() => setActiveTab('nearby')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'nearby'
                  ? 'bg-emerald-50 text-emerald-700 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Nearby Swaps</span>
            </button>

            {isAuthenticated && (
              <button
                onClick={() => setActiveTab('my-swaps')}
                className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all relative ${
                  activeTab === 'my-swaps'
                    ? 'bg-emerald-50 text-emerald-700 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                <Repeat className="w-4 h-4 text-emerald-600" />
                <span>My Swaps</span>
                {mySwapsCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 bg-emerald-600 text-white rounded-full text-xs font-bold">
                    {mySwapsCount}
                  </span>
                )}
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'admin'
                    ? 'bg-amber-100 text-amber-900 shadow-sm'
                    : 'text-amber-700 hover:bg-amber-50'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>Admin Panel</span>
              </button>
            )}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-3">
            {/* Quick Demo Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setDemoMenuOpen(!demoMenuOpen)}
                className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Demo Switcher</span>
                <ChevronDown className="w-3 h-3 ml-0.5" />
              </button>

              {demoMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-stone-200 py-2 z-50 text-left animate-in fade-in slide-in-from-top-1">
                  <div className="px-3 py-1.5 border-b border-stone-100">
                    <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Switch Test Persona</p>
                  </div>
                  {DEMO_ACCOUNTS.map(acc => (
                    <button
                      key={acc.email}
                      onClick={() => {
                        demoLogin(acc.email);
                        setDemoMenuOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-stone-50 flex items-center justify-between transition"
                    >
                      <div>
                        <p className="text-sm font-semibold text-stone-800">{acc.name}</p>
                        <p className="text-xs text-stone-500">{acc.location}</p>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                          acc.role === 'Admin' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {acc.role}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* List an Item Button */}
            <button
              onClick={onOpenCreate}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow transition transform active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">List Garment</span>
              <span className="sm:hidden">List</span>
            </button>

            {/* Auth Dropdown or Login Button */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-stone-100 transition"
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-emerald-500"
                  />
                  <span className="text-sm font-medium text-stone-700 hidden lg:inline">{user.name.split(' ')[0]}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-stone-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-1">
                    <div className="px-3.5 py-2 border-b border-stone-100">
                      <p className="text-sm font-semibold text-stone-900">{user.name}</p>
                      <p className="text-xs text-stone-500 truncate">{user.email}</p>
                      <div className="mt-1 flex items-center space-x-1.5 text-xs text-emerald-700">
                        <Recycle className="w-3 h-3" />
                        <span>{user.ecoImpact?.itemsSwapped || 0} Swaps • {user.ecoImpact?.textileSavedKg || 0}kg Diverted</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setActiveTab('profile');
                        setDropdownOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-sm text-stone-700 hover:bg-stone-50 flex items-center space-x-2"
                    >
                      <User className="w-4 h-4 text-stone-400" />
                      <span>My Eco Profile</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveTab('my-swaps');
                        setDropdownOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-sm text-stone-700 hover:bg-stone-50 flex items-center space-x-2"
                    >
                      <Repeat className="w-4 h-4 text-stone-400" />
                      <span>Active Swap Trades</span>
                    </button>

                    {isAdmin && (
                      <button
                        onClick={() => {
                          setActiveTab('admin');
                          setDropdownOpen(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-sm text-amber-800 hover:bg-amber-50 flex items-center space-x-2"
                      >
                        <ShieldCheck className="w-4 h-4 text-amber-600" />
                        <span>Moderator Dashboard</span>
                      </button>
                    )}

                    <div className="border-t border-stone-100 mt-1">
                      <button
                        onClick={() => {
                          logout();
                          setDropdownOpen(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-4 py-2 rounded-xl text-sm font-semibold border border-stone-300 text-stone-700 hover:bg-stone-50 transition"
              >
                Sign In
              </button>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-stone-600 hover:bg-stone-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-stone-200 space-y-1">
            <button
              onClick={() => {
                setActiveTab('explore');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              Explore Wardrobes
            </button>
            <button
              onClick={() => {
                setActiveTab('calculator');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100 flex items-center space-x-2"
            >
              <Calculator className="w-4 h-4 text-emerald-600" />
              <span>Fair Value Calculator</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('nearby');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100 flex items-center space-x-2"
            >
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Nearby Swaps</span>
            </button>
            {isAuthenticated && (
              <button
                onClick={() => {
                  setActiveTab('my-swaps');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100 flex items-center justify-between"
              >
                <div className="flex items-center space-x-2">
                  <Repeat className="w-4 h-4 text-emerald-600" />
                  <span>My Swaps</span>
                </div>
                {mySwapsCount > 0 && (
                  <span className="px-2 py-0.5 bg-emerald-600 text-white rounded-full text-xs font-bold">
                    {mySwapsCount}
                  </span>
                )}
              </button>
            )}
            {isAdmin && (
              <button
                onClick={() => {
                  setActiveTab('admin');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-amber-800 hover:bg-amber-50 flex items-center space-x-2"
              >
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>Admin Dashboard</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
