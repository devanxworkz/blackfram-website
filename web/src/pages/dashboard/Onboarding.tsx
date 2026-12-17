import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brand } from '../../components/Brand';
import { useAuth } from '../../context/AuthProvider';
import { useToast } from '../../components/Toast';
import { ApiError, api } from '../../lib/api';

const NICHES = [
  { value: 'minimal', label: 'Minimal', icon: 'crop_square' },
  { value: 'instagram', label: 'Instagram', icon: 'photo_library' },
  { value: 'youtube', label: 'YouTube', icon: 'play_circle' },
  { value: 'photographer', label: 'Photographer', icon: 'photo_camera' },
  { value: 'artist', label: 'Artist', icon: 'palette' },
  { value: 'podcaster', label: 'Podcaster', icon: 'podcasts' },
  { value: 'author', label: 'Author', icon: 'menu_book' },
  { value: 'musician', label: 'Musician', icon: 'music_note' },
  { value: 'coach', label: 'Coach', icon: 'school' },
  { value: 'affiliate', label: 'Affiliate', icon: 'sell' },
];

const GOALS = [
  'Attract brand collaborations',
  'Sell digital products & presets',
  'Grow newsletter subscribers',
  'Share links & content',
];

export default function Onboarding() {
  const { profile, refresh } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [country, setCountry] = useState(profile?.country ?? 'IN');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'hi' | 'kn'>(
    (profile?.preferredLanguage as 'en' | 'hi' | 'kn') ?? 'en',
  );
  const [niche, setNiche] = useState(profile?.niche ?? 'photographer');
  const [primaryGoal, setPrimaryGoal] = useState(profile?.primaryGoal ?? GOALS[0]!);
  const [instagramHandle, setInstagramHandle] = useState('');
  const [youtubeHandle, setYoutubeHandle] = useState('');
  const [xHandle, setXHandle] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initials = (displayName || username || 'B')
    .split(/\s+/)
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  async function handleAvatarUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        credentials: 'include',
        body: form,
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = (await res.json()) as { url: string };
      setAvatarUrl(data.url);
    } catch {
      setError('Could not upload photo. Please try a JPG or PNG under 5 MB.');
    } finally {
      setUploading(false);
    }
  }

  async function finish(skip = false, goToEditor = false) {
    setBusy(true);
    setError(null);
    try {
      const socialLinks: { title: string; url: string; icon: string }[] = [];
      if (!skip) {
        if (instagramHandle.trim()) {
          const val = instagramHandle.trim();
          socialLinks.push({
            title: 'Instagram',
            url: val.startsWith('http') ? val : `https://instagram.com/${val.replace(/^@/, '')}`,
            icon: 'instagram',
          });
        }
        if (youtubeHandle.trim()) {
          const val = youtubeHandle.trim();
          socialLinks.push({
            title: 'YouTube',
            url: val.startsWith('http') ? val : `https://youtube.com/@${val.replace(/^@/, '')}`,
            icon: 'youtube',
          });
        }
        if (xHandle.trim()) {
          const val = xHandle.trim();
          socialLinks.push({
            title: 'X',
            url: val.startsWith('http') ? val : `https://x.com/${val.replace(/^@/, '')}`,
            icon: 'x',
          });
        }
        if (whatsappNumber.trim()) {
          const digits = whatsappNumber.replace(/[^0-9]/g, '');
          if (digits) {
            socialLinks.push({
              title: 'WhatsApp',
              url: `https://wa.me/${digits}`,
              icon: 'whatsapp',
            });
          }
        }
      }
      await api.put('/api/profile/onboarding', {
        displayName: displayName.trim() || undefined,
        username: username.trim() || undefined,
        avatarUrl: avatarUrl.trim() || null,
        bio: bio.trim() || undefined,
        country: country.trim() || null,
        preferredLanguage,
        niche,
        primaryGoal,
        socialLinks,
        skip,
      });
      await refresh();
      toast.push(skip ? 'You can complete your profile anytime.' : 'Creator profile saved!', 'success');
      navigate(goToEditor ? '/dashboard/editor?ai=1' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save onboarding details.');
    } finally {
      setBusy(false);
    }
  }

  function handleNext(e: FormEvent) {
    e.preventDefault();
    if (step < 3) {
      setStep((s) => (s + 1) as 1 | 2 | 3);
      return;
    }
    void finish(false, false);
  }

  return (
    <div className="min-h-screen bg-bg text-ink antialiased flex flex-col justify-between">
      {/* Onboarding Header */}
      <header className="border-b border-border bg-elevated px-gutter-lg h-16 flex items-center justify-between">
        <Brand to="/" size="md" />

        <div className="hidden sm:flex items-center gap-gutter-sm" aria-label="Onboarding progress">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`px-2.5 py-1 rounded-full font-mono text-mono-sm ${
              step === 1 ? 'bg-accent text-on-accent' : 'bg-surface text-ink-muted'
            }`}
          >
            1. Identity
          </button>
          <span className="w-6 h-px bg-border" />
          <button
            type="button"
            onClick={() => setStep(2)}
            className={`px-2.5 py-1 rounded-full font-mono text-mono-sm ${
              step === 2 ? 'bg-accent text-on-accent' : 'bg-surface text-ink-muted'
            }`}
          >
            2. Niche &amp; Goal
          </button>
          <span className="w-6 h-px bg-border" />
          <button
            type="button"
            onClick={() => setStep(3)}
            className={`px-2.5 py-1 rounded-full font-mono text-mono-sm ${
              step === 3 ? 'bg-accent text-on-accent' : 'bg-surface text-ink-muted'
            }`}
          >
            3. Socials
          </button>
        </div>

        <button
          type="button"
          onClick={() => void finish(true)}
          disabled={busy}
          className="font-label text-label-md text-ink-muted hover:text-ink transition-colors duration-state-change"
        >
          Skip for now
        </button>
      </header>

      {/* Main Step Content */}
      <main
        className={`flex-1 w-full ${
          step === 2 ? 'max-w-3xl' : 'max-w-2xl'
        } mx-auto px-gutter-lg py-section flex flex-col gap-gutter-lg`}
      >
        {error && (
          <div role="alert" className="p-gutter-sm rounded bg-danger-soft text-on-danger-soft font-body text-body-sm">
            {error}
          </div>
        )}

        {step === 1 && (
          <>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-accent uppercase">Step 1 of 3</span>
              <h1 className="font-headline text-display-md text-ink">Set up your creator identity.</h1>
              <p className="font-body text-body-md text-ink-muted">
                Choose your public handle, upload a portrait, and write a short introduction.
              </p>
            </div>

            <form onSubmit={handleNext} className="bg-elevated border border-border rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-gutter-md pb-gutter-md border-b border-border">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName || 'Profile avatar'}
                    className="w-20 h-20 rounded-full object-cover border border-border shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-accent-soft text-on-accent-soft border border-border shrink-0 flex items-center justify-center font-headline text-headline-md">
                    {initials}
                  </div>
                )}
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-ink">Profile photo</span>
                  <p className="font-body text-body-sm text-ink-muted">Square JPG or PNG, at least 400×400px.</p>
                  <div className="flex items-center gap-gutter-sm pt-1">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleAvatarUpload(f);
                      }}
                    />
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileRef.current?.click()}
                      className="px-gutter-md py-1.5 rounded bg-surface border border-border font-label text-label-sm text-ink hover:bg-surface-hover transition-colors duration-state-change"
                    >
                      {uploading ? 'Uploading…' : 'Upload new photo'}
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl('')}
                        className="px-gutter-sm py-1.5 rounded font-label text-label-sm text-ink-muted hover:text-danger"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-ink">Display name</span>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ananya Rao"
                    className="w-full min-h-11 px-gutter-md rounded bg-bg text-ink border border-border focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary font-body text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-ink">Public username</span>
                  <div className="flex items-center min-h-11 px-gutter-md rounded bg-bg border border-border focus-within:border-accent focus-within:ring-2 focus-within:ring-primary/20">
                    <span className="font-mono text-mono-md text-ink-muted shrink-0">/u/</span>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ''))}
                      placeholder="ananya"
                      className="w-full border-0 bg-transparent p-0 pl-1 font-mono text-mono-md text-ink focus:ring-0 focus:outline-none"
                    />
                    {username.length >= 2 && (
                      <span className="material-symbols-outlined text-[18px] text-success shrink-0" aria-label="Valid">
                        check_circle
                      </span>
                    )}
                  </div>
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-ink">Creator bio</span>
                  <span className="font-mono text-mono-sm text-ink-muted tabular-nums">
                    {bio.length} / 160
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={160}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="35mm travel diaries from Kyoto to Kochi. Presets, zines, and brand storytelling."
                  className="w-full px-gutter-md py-gutter-sm rounded bg-bg text-ink border border-border focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary font-body text-body-md"
                />
              </label>

              <div className="flex items-center justify-between pt-gutter-sm border-t border-border">
                <span className="font-body text-body-sm text-ink-muted">You can edit everything later in Page Editor.</span>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change"
                >
                  <span>Save &amp; continue</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            </form>
          </>
        )}

        {step === 2 && (
          <>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-accent uppercase">Step 2 of 3</span>
              <h1 className="font-headline text-display-md text-ink">Tailor your page to your craft.</h1>
              <p className="font-body text-body-md text-ink-muted">
                We&apos;ll pre-select a matching template, currency, and AI draft structure.
              </p>
            </div>

            <form onSubmit={handleNext} className="bg-elevated border border-border rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-lg text-ink">Select your primary niche</span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm">
                  {NICHES.map((item) => {
                    const selected = niche === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setNiche(item.value)}
                        className={
                          selected
                            ? 'p-gutter-sm rounded bg-accent-soft border border-accent flex flex-col items-center gap-1.5 text-on-accent-soft'
                            : 'p-gutter-sm rounded bg-bg border border-border hover:border-border-strong flex flex-col items-center gap-1.5 text-ink-muted hover:text-ink'
                        }
                      >
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className="font-label text-label-sm">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-border">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-ink">Country / Region</span>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full min-h-11 px-gutter-md rounded bg-bg text-ink border border-border focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary font-body text-body-md"
                  >
                    <option value="IN">India (INR ₹)</option>
                    <option value="US">United States (USD $)</option>
                    <option value="GB">United Kingdom (GBP £)</option>
                    <option value="CA">Canada (CAD $)</option>
                    <option value="AU">Australia (AUD $)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-ink">Preferred language</span>
                  <select
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'hi' | 'kn')}
                    className="w-full min-h-11 px-gutter-md rounded bg-bg text-ink border border-border focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary font-body text-body-md"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                    <option value="kn">ಕನ್ನಡ (Kannada)</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-border">
                <span className="font-label text-label-md text-ink">Primary goal for your page</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  {GOALS.map((goal) => {
                    const selected = primaryGoal === goal;
                    return (
                      <button
                        key={goal}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setPrimaryGoal(goal)}
                        className={
                          selected
                            ? 'p-gutter-md rounded bg-accent-soft border border-accent text-left flex items-center justify-between'
                            : 'p-gutter-md rounded bg-bg border border-border hover:border-border-strong text-left flex items-center justify-between'
                        }
                      >
                        <span className={`font-label text-label-md ${selected ? 'text-on-accent-soft' : 'text-ink'}`}>
                          {goal}
                        </span>
                        {selected && (
                          <span className="material-symbols-outlined text-[18px] text-accent" aria-hidden="true">
                            check_circle
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-gutter-sm border-t border-border">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 px-gutter-md min-h-11 rounded bg-bg border border-border font-label text-label-md text-ink hover:bg-surface"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_back
                  </span>
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change"
                >
                  <span>Continue</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            </form>
          </>
        )}

        {step === 3 && (
          <>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-accent uppercase">Step 3 of 3</span>
              <h1 className="font-headline text-display-md text-ink">Connect your social channels.</h1>
              <p className="font-body text-body-md text-ink-muted">
                Add the handles you want displayed on your creator header. Leave any blank to skip.
              </p>
            </div>

            <form onSubmit={handleNext} className="bg-elevated border border-border rounded-lg p-gutter-xl flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-ink">Instagram handle</span>
                <div className="flex items-center min-h-11 px-gutter-md rounded bg-bg border border-border focus-within:border-accent">
                  <span className="font-mono text-mono-md text-ink-muted shrink-0">instagram.com/</span>
                  <input
                    type="text"
                    value={instagramHandle}
                    onChange={(e) => setInstagramHandle(e.target.value)}
                    placeholder="ananyarao.film"
                    className="w-full border-0 bg-transparent p-0 pl-1 font-mono text-mono-md text-ink focus:ring-0 focus:outline-none"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-ink">YouTube channel</span>
                <div className="flex items-center min-h-11 px-gutter-md rounded bg-bg border border-border focus-within:border-accent">
                  <span className="font-mono text-mono-md text-ink-muted shrink-0">youtube.com/@</span>
                  <input
                    type="text"
                    value={youtubeHandle}
                    onChange={(e) => setYoutubeHandle(e.target.value)}
                    placeholder="ananyadiaries"
                    className="w-full border-0 bg-transparent p-0 pl-1 font-mono text-mono-md text-ink focus:ring-0 focus:outline-none"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-ink">X / Twitter</span>
                <div className="flex items-center min-h-11 px-gutter-md rounded bg-bg border border-border focus-within:border-accent">
                  <span className="font-mono text-mono-md text-ink-muted shrink-0">x.com/</span>
                  <input
                    type="text"
                    value={xHandle}
                    onChange={(e) => setXHandle(e.target.value)}
                    placeholder="username"
                    className="w-full border-0 bg-transparent p-0 pl-1 font-mono text-mono-md text-ink focus:ring-0 focus:outline-none"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-ink">WhatsApp Business (for brand enquiries)</span>
                <input
                  type="tel"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full min-h-11 px-gutter-md rounded bg-bg text-ink border border-border focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary font-mono text-mono-md"
                />
              </label>

              <div className="mt-gutter-sm p-gutter-md rounded-lg bg-contrast-panel text-on-contrast-panel flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-mono-sm text-accent-soft uppercase">Setup Complete</span>
                  <span className="font-title text-title-md text-on-contrast-panel">
                    Your /u/{username || 'creator'} workspace is ready.
                  </span>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void finish(false, true)}
                  className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change shrink-0 disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    auto_awesome
                  </span>
                  <span>Generate AI page</span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-gutter-sm border-t border-border">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1 px-gutter-md min-h-11 rounded bg-bg border border-border font-label text-label-md text-ink hover:bg-surface"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_back
                  </span>
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="font-label text-label-md text-ink-muted hover:text-ink underline underline-offset-2"
                >
                  {busy ? 'Saving…' : 'Go to dashboard without AI'}
                </button>
              </div>
            </form>
          </>
        )}
      </main>

      <footer className="px-gutter-lg py-gutter-md border-t border-border bg-surface text-center font-mono text-mono-sm text-ink-muted">
        Blackfram · Step {step} of 3
      </footer>
    </div>
  );
}
