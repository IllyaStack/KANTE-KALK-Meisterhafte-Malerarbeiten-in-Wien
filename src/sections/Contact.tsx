import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { CheckCircle2, ImagePlus, Mail, MapPin, Phone, X } from 'lucide-react';
import { company, type WallColor } from '../data/content';
import { conditionLabels, formatEuro, type EstimateInput, type EstimateResult } from '../lib/estimate';
import { DemoBadge, Reveal, SectionHead } from '../components/ui';

type Attachment = { id: string; name: string; size: number; url: string };

type Props = {
  estimate: { input: EstimateInput; result: EstimateResult } | null;
  selectedColor: WallColor | null;
  onClearEstimate: () => void;
};

type Errors = Partial<Record<'name' | 'email' | 'message' | 'consent', string>>;

export function Contact({ estimate, selectedColor, onClearEstimate }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [service, setService] = useState('Innenmalerei');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (selectedColor) {
      setMessage((prev) =>
        prev.includes(selectedColor.code)
          ? prev
          : `${prev ? prev + '\n' : ''}Gewünschter Farbton aus dem Konfigurator: ${selectedColor.name} (${selectedColor.code}, ${selectedColor.hex})`,
      );
    }
  }, [selectedColor]);

  useEffect(() => {
    return () => {
      files.forEach((f) => URL.revokeObjectURL(f.url));
    };
  }, [files]);

  const handleFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files ?? []).slice(0, 4 - files.length);
    const added: Attachment[] = list
      .filter((f) => f.type.startsWith('image/'))
      .map((f) => ({
        id: `${f.name}-${f.size}-${Math.random().toString(36).slice(2)}`,
        name: f.name,
        size: f.size,
        url: URL.createObjectURL(f),
      }));
    setFiles((prev) => [...prev, ...added].slice(0, 4));
    e.target.value = '';
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((f) => f.id !== id);
    });
  };

  const validate = (): Errors => {
    const next: Errors = {};
    if (!name.trim()) next.name = 'Bitte geben Sie Ihren Namen an.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Bitte geben Sie eine gültige E-Mail-Adresse an.';
    if (message.trim().length < 10) next.message = 'Bitte beschreiben Sie Ihr Vorhaben kurz (mind. 10 Zeichen).';
    if (!consent) next.consent = 'Bitte bestätigen Sie den Hinweis zur Demo-Verarbeitung.';
    return next;
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;
    setSubmitted(true);
  };

  return (
    <section id="kontakt" className="plaster plaster-dark bg-graphit py-24 text-kalk lg:py-36" aria-labelledby="kontakt-title">
      <div className="container-x">
        <SectionHead
          dark
          index="06"
          label="Kontakt"
          title={
            <span id="kontakt-title">
              Unverbindliches <em className="text-sand">Angebot</em> anfragen.
            </span>
          }
          intro="Schildern Sie uns kurz Ihr Projekt oder übernehmen Sie Ihre Angaben aus dem Kostenrechner. Gerne können Sie auch Fotos der Räume beifügen."
        />

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="space-y-8 lg:col-span-4">
            <div className="border-t border-kalk/15 pt-6">
              <p className="label text-salbei">Atelier &amp; Büro (Demo)</p>
              <ul className="mt-5 space-y-4 text-sm text-kalk/80">
                <li className="flex items-start gap-3">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-sand" aria-hidden />
                  <span>
                    {company.street}
                    <br />
                    {company.city}
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone size={16} className="shrink-0 text-sand" aria-hidden />
                  <a href={company.phoneHref} className="hover:text-kalk">
                    {company.phone}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail size={16} className="shrink-0 text-sand" aria-hidden />
                  <a href={`mailto:${company.email}`} className="hover:text-kalk">
                    {company.email}
                  </a>
                </li>
              </ul>
              <p className="mt-6 text-xs text-kalk/50">
                Erreichbarkeit: {company.hours} · {company.region}
              </p>
            </div>

            {estimate && (
              <div className="border border-kalk/20 bg-kalk/5 p-6 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="label text-sand">Übernommene Kalkulation</span>
                  <button
                    type="button"
                    onClick={onClearEstimate}
                    className="text-xs text-kalk/60 underline hover:text-kalk"
                  >
                    Entfernen
                  </button>
                </div>
                <p className="mt-3 font-serif text-2xl">
                  {formatEuro(estimate.result.min)} – {formatEuro(estimate.result.max)}
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-kalk/70">
                  <li>Fläche: {estimate.input.area} m² · {estimate.input.rooms} Räume · Höhe {estimate.input.height} m</li>
                  <li>Zustand: {conditionLabels[estimate.input.condition]}</li>
                  <li>Decken streichen: {estimate.input.ceiling ? 'Ja' : 'Nein'} · Farbtöne: {estimate.input.colors}</li>
                  {estimate.input.date && <li>Wunschtermin: {estimate.input.date}</li>}
                </ul>
              </div>
            )}
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-8">
            {submitted ? (
              <div className="border border-kalk/20 bg-kalk/5 p-8 sm:p-12" role="status" aria-live="polite">
                <div className="flex items-center gap-3 text-salbei">
                  <CheckCircle2 size={24} aria-hidden />
                  <DemoBadge className="border-salbei/60 text-salbei">Simulierte Übermittlung</DemoBadge>
                </div>
                <h3 className="mt-6 text-3xl sm:text-4xl">Vielen Dank für Ihre Demo-Anfrage, {name}.</h3>
                <p className="mt-4 max-w-xl leading-relaxed text-kalk/75">
                  Dies ist eine reine Frontend-Demonstration ohne Server-Versand. Es wurden keine Daten gespeichert oder versendet.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn mt-8 border border-kalk/40 text-kalk hover:bg-kalk hover:text-graphit"
                >
                  Weitere Anfrage testen
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-8 bg-kalk p-8 text-graphit sm:p-12">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-graphit/10 pb-5">
                  <p className="label text-graphit/60">Anfrageformular</p>
                  <DemoBadge>Demo-Formular (kein realer Versand)</DemoBadge>
                </div>

                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <label htmlFor="f-name" className="label block text-graphit/70">
                      Name *
                    </label>
                    <input
                      id="f-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      placeholder="Vor- und Nachname"
                      className="field"
                    />
                    {errors.name && <p className="mt-1.5 text-xs text-ziegel">{errors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="f-email" className="label block text-graphit/70">
                      E-Mail *
                    </label>
                    <input
                      id="f-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      placeholder="name@beispiel.at"
                      className="field"
                    />
                    {errors.email && <p className="mt-1.5 text-xs text-ziegel">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="f-phone" className="label block text-graphit/70">
                      Telefon (optional)
                    </label>
                    <input
                      id="f-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+43 …"
                      className="field"
                    />
                  </div>

                  <div>
                    <label htmlFor="f-district" className="label block text-graphit/70">
                      Bezirk / Ort
                    </label>
                    <input
                      id="f-district"
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="z. B. 1070 Wien"
                      className="field"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="f-service" className="label block text-graphit/70">
                    Gewünschte Leistung
                  </label>
                  <select id="f-service" value={service} onChange={(e) => setService(e.target.value)} className="field">
                    <option value="Innenmalerei">Innenmalerei</option>
                    <option value="Fassadenanstrich">Fassadenanstrich</option>
                    <option value="Putzarbeiten">Putzarbeiten</option>
                    <option value="Renovierung">Renovierung</option>
                    <option value="Dekorative Oberflächen">Dekorative Oberflächen</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="f-message" className="label block text-graphit/70">
                    Projektbeschreibung *
                  </label>
                  <textarea
                    id="f-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    placeholder="Kurze Angaben zu Räumen, Untergrund und gewünschtem Zeitraum …"
                    className="field resize-y"
                  />
                  {errors.message && <p className="mt-1.5 text-xs text-ziegel">{errors.message}</p>}
                </div>

                {/* Bildanhänge */}
                <div>
                  <span className="label block text-graphit/70">Fotos anhängen (optional, max. 4 Bilder)</span>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <label className="btn-ghost cursor-pointer !py-3">
                      <ImagePlus size={16} aria-hidden />
                      <span>Bilder auswählen</span>
                      <input type="file" accept="image/*" multiple onChange={handleFiles} className="sr-only" />
                    </label>
                    <span className="text-xs text-graphit/55">Nur lokale Vorschau im Browser.</span>
                  </div>
                  {files.length > 0 && (
                    <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {files.map((f) => (
                        <li key={f.id} className="relative border border-graphit/15 bg-sand/30 p-1.5">
                          <img src={f.url} alt={f.name} className="aspect-[4/3] w-full object-cover" />
                          <p className="mt-1 truncate text-[0.68rem] text-graphit/70">{f.name}</p>
                          <button
                            type="button"
                            onClick={() => removeFile(f.id)}
                            aria-label={`${f.name} entfernen`}
                            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center bg-graphit/80 text-kalk hover:bg-ziegel"
                          >
                            <X size={12} aria-hidden />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <label className="flex items-start gap-3 text-sm text-graphit/80">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-ziegel"
                    />
                    <span>
                      Mir ist bekannt, dass dies eine fiktive Demo-Website ist und beim Absenden keine echte Angebotsanfrage übermittelt wird. *
                    </span>
                  </label>
                  {errors.consent && <p className="mt-1.5 text-xs text-ziegel">{errors.consent}</p>}
                </div>

                <button type="submit" className="btn-primary w-full sm:w-auto">
                  Demo-Anfrage absenden
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
