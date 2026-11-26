import { useEffect, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Github,
  Mail,
  Send,
  User,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  ABOUT_INFO,
  CONTACT_INFO,
  DEVELOPER_PROFILE,
  PROJECTS,
  TECHNOLOGIES,
} from '../data/portfolioData';
import { DestinationId, DESTINATIONS } from '../world/worldLayout';

interface DestinationModalProps {
  zoneId: DestinationId;
  onClose: () => void;
  onSwitchZone: (zoneId: DestinationId) => void;
}

export function DestinationModal({ zoneId, onClose, onSwitchZone }: DestinationModalProps) {
  const dest = DESTINATIONS.find((d) => d.id === zoneId);
  const project = PROJECTS.find((p) => p.id === zoneId);

  const [selectedTechId, setSelectedTechId] = useState(TECHNOLOGIES[0].id);
  const [githubNoticeId, setGithubNoticeId] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [projectViewMode, setProjectViewMode] = useState<'preview' | 'live'>('preview');

  useEffect(() => {
    setProjectViewMode('preview');
    setImageFailed(false);
    setGithubNoticeId(null);
  }, [zoneId]);

  // Contact form state
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [messageText, setMessageText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const selectedTech = TECHNOLOGIES.find((t) => t.id === selectedTechId) ?? TECHNOLOGIES[0];

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(CONTACT_INFO.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !messageText.trim()) {
      setFormError('Please fill in your name, email, and message.');
      return;
    }
    setFormError(null);
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={dest?.name ?? 'Destination Details'}
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0e1624] shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <span
              className="h-3 w-3 rounded-sm shrink-0"
              style={{ backgroundColor: dest?.color ?? '#f59e0b' }}
            />
            <div>
              <div className="text-xs font-medium text-slate-400">{dest?.areaTag}</div>
              <h2 className="font-display text-xl font-bold text-white">{dest?.name}</h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
            aria-label="Close panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 panel-scroll">
          {/* AREA 01 — DEVELOPER HOME */}
          {zoneId === 'dev-home' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-2xl font-bold text-white">
                  {DEVELOPER_PROFILE.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-amber-400">
                  {DEVELOPER_PROFILE.title}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  {DEVELOPER_PROFILE.intro}
                </p>
              </div>

              <div className="border-t border-slate-800 pt-5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Interests in Web Development
                </h4>
                <ul className="mt-3 space-y-2 text-sm text-slate-300">
                  {DEVELOPER_PROFILE.interests.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-800 pt-5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Technologies I Use
                </h4>
                <p className="mt-2.5 text-sm font-medium text-slate-200">
                  {DEVELOPER_PROFILE.coreTechnologies.join(' · ')}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-slate-800 pt-5">
                <button
                  type="button"
                  onClick={() => onSwitchZone('project-coffee')}
                  className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
                >
                  View Projects
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchZone('contact-station')}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  Contact Station
                </button>
              </div>
            </div>
          )}

          {/* AREA 02 — PROJECT DETAILS */}
          {project && (
            <div className="space-y-5">
              {/* View Switcher: Preview Image vs Live Embedded Interface */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1 rounded-lg bg-slate-900 p-1">
                  <button
                    type="button"
                    onClick={() => setProjectViewMode('preview')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      projectViewMode === 'preview'
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setProjectViewMode('live')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      projectViewMode === 'live'
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Live Interface
                  </button>
                </div>

                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-amber-400 hover:underline"
                >
                  Open in new tab
                </a>
              </div>

              {/* Preview Image or Live Interface Frame */}
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                {projectViewMode === 'live' ? (
                  <iframe
                    src={project.liveUrl}
                    title={`${project.title} live interface`}
                    className="h-full w-full border-0 bg-white"
                    loading="lazy"
                  />
                ) : !imageFailed ? (
                  <img
                    src={project.previewImage}
                    alt={`${project.title} preview`}
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-slate-900 p-6 text-center">
                    <Code2 className="h-10 w-10 text-slate-500" />
                    <span className="mt-2 font-display text-lg font-bold text-white">
                      {project.title}
                    </span>
                    <span className="text-xs text-slate-400">{project.subtitle}</span>
                  </div>
                )}
              </div>

              <div>
                <div className="text-xs font-medium text-slate-400">{project.subtitle}</div>
                <h3 className="mt-1 font-display text-2xl font-bold text-white">
                  {project.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {project.description}
                </p>
              </div>

              <div className="space-y-2 border-t border-slate-800 pt-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Highlights
                </div>
                <ul className="space-y-1.5 text-sm text-slate-300">
                  {project.highlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2.5">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: project.accentColor }}
                      />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-800 pt-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Technology Stack
                </div>
                <p className="mt-2 text-sm font-medium text-slate-200">
                  {project.stack.join(' · ')}
                </p>
              </div>

              {/* Project Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 border-t border-slate-800 pt-5">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
                >
                  <ExternalLink className="h-4 w-4" />
                  Live Website
                </a>

                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-700"
                  >
                    <Github className="h-4 w-4" />
                    GitHub
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setGithubNoticeId(githubNoticeId === project.id ? null : project.id)
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-5 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-700 cursor-pointer"
                  >
                    <Github className="h-4 w-4" />
                    GitHub
                  </button>
                )}
              </div>

              {githubNoticeId === project.id && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-xs text-slate-300">
                  <span>
                    Source repository link is private or not publicly linked for this project.
                  </span>
                  <button
                    type="button"
                    onClick={() => onSwitchZone('contact-station')}
                    className="font-semibold text-amber-400 hover:underline cursor-pointer"
                  >
                    Request Access
                  </button>
                </div>
              )}
            </div>
          )}

          {/* AREA 03 — TECHNOLOGY PARK */}
          {zoneId === 'tech-park' && (
            <div className="space-y-5">
              <p className="text-sm leading-relaxed text-slate-300">
                Select any technology totem from the park to inspect how I use it across front-end projects.
              </p>

              {/* Interactive Segmented Grid */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {TECHNOLOGIES.map((tech) => {
                  const isSelected = tech.id === selectedTech.id;
                  return (
                    <button
                      key={tech.id}
                      type="button"
                      onClick={() => setSelectedTechId(tech.id)}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-amber-400 bg-slate-800 text-white'
                          : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-sm shrink-0"
                        style={{ backgroundColor: tech.color }}
                      />
                      <span className="text-xs font-semibold truncate">{tech.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Technology Details */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-5">
                <div className="flex items-center gap-3">
                  <span
                    className="h-4 w-4 rounded-sm shrink-0"
                    style={{ backgroundColor: selectedTech.color }}
                  />
                  <div>
                    <div className="text-xs font-medium text-slate-400">
                      {selectedTech.category}
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {selectedTech.name}
                    </h3>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {selectedTech.summary}
                </p>
              </div>
            </div>
          )}

          {/* AREA 04 — ABOUT ME */}
          {zoneId === 'about-me' && (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/20 text-pink-400">
                  <User className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {ABOUT_INFO.subtitle}
                  </h3>
                  <p className="text-xs text-slate-400">Ashraf · Front-End Developer</p>
                </div>
              </div>

              <div className="space-y-4 border-t border-slate-800 pt-4 text-sm leading-relaxed text-slate-300">
                <div>
                  <h4 className="font-display text-sm font-semibold text-white">
                    Developer Journey
                  </h4>
                  <p className="mt-1">{ABOUT_INFO.journey}</p>
                </div>

                <div>
                  <h4 className="font-display text-sm font-semibold text-white">
                    Interest in Modern Websites
                  </h4>
                  <p className="mt-1">{ABOUT_INFO.interestInWeb}</p>
                </div>

                <div>
                  <h4 className="font-display text-sm font-semibold text-white">
                    Learning Process
                  </h4>
                  <p className="mt-1">{ABOUT_INFO.learningProcess}</p>
                </div>

                <div>
                  <h4 className="font-display text-sm font-semibold text-white">
                    Development Goals
                  </h4>
                  <p className="mt-1">{ABOUT_INFO.goals}</p>
                </div>
              </div>
            </div>
          )}

          {/* AREA 05 — CONTACT STATION */}
          {zoneId === 'contact-station' && (
            <div className="space-y-5">
              <p className="text-sm leading-relaxed text-slate-300">
                {CONTACT_INFO.location}. Send a direct message below or reach out via email or GitHub.
              </p>

              {/* Quick Contact Actions */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-slate-400">Email</div>
                    <div className="truncate text-xs font-semibold text-white">
                      {CONTACT_INFO.email}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      title="Copy Email"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                    >
                      {copiedEmail ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      title="Send Email"
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500 text-slate-950 hover:bg-teal-400"
                    >
                      <Mail className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                <a
                  href={CONTACT_INFO.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-3 transition-colors hover:border-slate-700 hover:bg-slate-800/80"
                >
                  <div>
                    <div className="text-[11px] font-medium text-slate-400">GitHub</div>
                    <div className="text-xs font-semibold text-white">Visit GitHub</div>
                  </div>
                  <Github className="h-5 w-5 text-slate-300" />
                </a>
              </div>

              {/* Functional Contact Form */}
              <div className="border-t border-slate-800 pt-5">
                {submitted ? (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/50 p-5 text-center">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                      <Check className="h-5 w-5" />
                    </div>
                    <h4 className="mt-3 font-display text-base font-bold text-white">
                      Message Ready
                    </h4>
                    <p className="mt-1 text-xs text-slate-300">
                      Thank you, {senderName}. You can also open your default mail client to dispatch directly.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-3">
                      <a
                        href={`mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(
                          `Portfolio Inquiry from ${senderName}`
                        )}&body=${encodeURIComponent(
                          `From: ${senderName} (${senderEmail})\n\n${messageText}`
                        )}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Open in Mail App
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setSenderName('');
                          setSenderEmail('');
                          setMessageText('');
                        }}
                        className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
                      >
                        Send Another
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1 block text-xs font-medium text-slate-400"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                          placeholder="Name"
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1 block text-xs font-medium text-slate-400"
                        >
                          Your Email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={senderEmail}
                          onChange={(e) => setSenderEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="contact-msg"
                        className="mb-1 block text-xs font-medium text-slate-400"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-msg"
                        rows={3}
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="Tell me about your project or question..."
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </div>
                    {formError && <p className="text-xs text-rose-400">{formError}</p>}
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-lg bg-teal-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-teal-400 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send Message
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
