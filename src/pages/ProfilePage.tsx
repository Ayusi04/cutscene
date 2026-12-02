import React, { useState } from 'react';
import { Check, MapPin, Save } from 'lucide-react';
import { AESTHETIC_CATEGORIES, GENERATED_SCENES } from '../data/inspirations';
import { AestheticCategory, NavPage, UserProfile } from '../types/cutscene';

interface ProfilePageProps {
  profile: UserProfile;
  savedCount: number;
  creationsCount: number;
  moodboardsCount: number;
  favouriteFramesCount: number;
  onSaveProfile: (profile: UserProfile) => void;
  onNavigate: (page: NavPage) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  savedCount,
  creationsCount,
  moodboardsCount,
  favouriteFramesCount,
  onSaveProfile,
  onNavigate,
}) => {
  const [form, setForm] = useState<UserProfile>(profile);
  const [savedToast, setSavedToast] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="relative z-10 max-w-[1100px] mx-auto px-4 sm:px-8 pt-8 pb-24 md:pb-16">
      <div className="bg-[#FFFFFF] rounded-3xl border border-[#E8D7C9] p-6 sm:p-9 shadow-[0_10px_34px_rgba(38,27,29,0.05)]">
        {/* Top Profile Identity */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-[#E8D7C9]">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-[#E8D7C9] shrink-0 bg-[#FAF4F0]">
              <img
                src={GENERATED_SCENES.heroParis}
                alt={form.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div>
              <p className="font-ui text-xs text-[#572632]">
                {form.signatureAesthetic} · {form.handle}
              </p>
              <h1 className="font-display text-3xl text-[#261B1D] mt-0.5">
                {form.name}
              </h1>
              <p className="font-body text-sm text-[#261B1D]/75 mt-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#C58D98]" />
                <span>{form.location}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('my-studio')}
            className="px-4 py-2.5 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] font-ui text-xs font-semibold text-[#572632] hover:bg-[#EBC9CD]/35 cursor-pointer self-start sm:self-auto"
          >
            Open My Creations
          </button>
        </div>

        {/* Studio Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-[#E8D7C9]">
          {[
            { label: 'Saved Scenes', value: savedCount },
            { label: 'Moodboards', value: moodboardsCount },
            { label: 'Saved Frames', value: favouriteFramesCount },
            { label: 'Studio Exports', value: creationsCount },
          ].map((stat) => (
            <div key={stat.label} className="p-4 rounded-2xl bg-[#FAF4F0] border border-[#E8D7C9]/60">
              <p className="font-display text-2xl text-[#572632] tabular-nums">
                {stat.value}
              </p>
              <p className="font-ui text-xs text-[#261B1D]/65 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Profile Editor Form */}
        <form onSubmit={handleSubmit} className="pt-7 space-y-5">
          <h2 className="font-display text-2xl text-[#261B1D]">Creator Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-ui text-xs font-semibold text-[#261B1D]/75 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] font-body text-sm text-[#261B1D]"
              />
            </div>

            <div>
              <label className="block font-ui text-xs font-semibold text-[#261B1D]/75 mb-1.5">
                Studio Handle
              </label>
              <input
                type="text"
                value={form.handle}
                onChange={(e) => setForm({ ...form, handle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] font-body text-sm text-[#261B1D]"
              />
            </div>

            <div>
              <label className="block font-ui text-xs font-semibold text-[#261B1D]/75 mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] font-body text-sm text-[#261B1D]"
              />
            </div>

            <div>
              <label className="block font-ui text-xs font-semibold text-[#261B1D]/75 mb-1.5">
                Signature Aesthetic
              </label>
              <select
                value={form.signatureAesthetic}
                onChange={(e) =>
                  setForm({
                    ...form,
                    signatureAesthetic: e.target.value as Exclude<
                      AestheticCategory,
                      'All'
                    >,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] font-ui text-xs text-[#261B1D]"
              >
                {AESTHETIC_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-ui text-xs font-semibold text-[#261B1D]/75 mb-1.5">
              Artist Statement / Bio
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF4F0] border border-[#E8D7C9] font-body text-sm text-[#261B1D]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#572632] text-[#FAF4F0] font-ui text-xs font-semibold hover:bg-[#572632]/90 cursor-pointer"
            >
              {savedToast ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span>{savedToast ? 'Profile Updated' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
