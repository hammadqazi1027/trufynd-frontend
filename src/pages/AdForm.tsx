/**
 * FILE: web/src/pages/AdForm.tsx
 * WHAT: Post/edit user ad form with categories, location, car/property details and photo uploads.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Loader2,
  MapPin,
  Save,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Meta, UploadResult, UserAdEdit, VerificationStatus } from '../lib/types';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/EmptyState';
import { cn } from '../lib/format';
import { safeImageUrl } from '../lib/url';

const GROUPS = [
  {
    value: 'houses',
    label: 'Houses',
    categories: [
      ['Houses_Property', 'Houses'],
      ['Farm_Houses', 'Farm Houses'],
      ['Upper_Portions', 'Upper Portions'],
      ['Lower_Portions', 'Lower Portions'],
      ['Penthouse', 'Penthouse'],
      ['Rooms', 'Rooms'],
    ],
  },
  {
    value: 'flats',
    label: 'Flats & apartments',
    categories: [
      ['Flats_Apartments', 'Flats'],
      ['Penthouse', 'Penthouse'],
      ['Upper_Portions', 'Upper Portions'],
    ],
  },
  {
    value: 'plots',
    label: 'Plots & land',
    categories: [
      ['Residential_Plots', 'Residential Plots'],
      ['Commercial_Plots', 'Commercial Plots'],
      ['Plot_Files', 'Plot Files'],
      ['Plot_Forms', 'Plot Forms'],
      ['Agricultural_Land', 'Agricultural Land'],
      ['Industrial_Land', 'Industrial Land'],
    ],
  },
  {
    value: 'commercial',
    label: 'Commercial',
    categories: [
      ['Offices', 'Offices'],
      ['Retail_Shops', 'Shops'],
      ['Buildings', 'Buildings'],
      ['Warehouses', 'Warehouses'],
      ['Factories', 'Factories'],
      ['Other_Commercial_Properties', 'Other'],
    ],
  },
  {
    value: 'cars',
    label: 'Cars',
    categories: [
      ['used-cars', 'Used Cars'],
      ['cars', 'Cars'],
      ['vehicles', 'Vehicles'],
    ],
  },
] as const;

const CITY_FALLBACK = [
  'Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Faisalabad', 'Peshawar',
  'Multan', 'Quetta', 'Hyderabad', 'Gujranwala', 'Sialkot', 'Bahawalpur',
  'Abbottabad', 'Mardan', 'Sargodha', 'Taxila',
];

const AREA_UNITS = [
  { value: 'marla', label: 'Marla' },
  { value: 'kanal', label: 'Kanal' },
  { value: 'sqft', label: 'Sq. ft.' },
  { value: 'sqm', label: 'Sq. m.' },
];

export function AdFormPage() {
  const { uid } = useParams();
  const editing = Boolean(uid);
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const fileRef = useRef<HTMLInputElement>(null);

  const [meta, setMeta] = useState<Meta | null>(null);
  const [verification, setVerification] = useState<VerificationStatus | null>(null);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [adStatus, setAdStatus] = useState('draft');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [purpose, setPurpose] = useState('for-sale');
  const [group, setGroup] = useState('houses');
  const [categorySlug, setCategorySlug] = useState('Houses_Property');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState('Islamabad');
  const [sector, setSector] = useState('');
  const [areaValue, setAreaValue] = useState('');
  const [areaUnit, setAreaUnit] = useState('marla');
  const [rooms, setRooms] = useState('');
  const [baths, setBaths] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [mileageKm, setMileageKm] = useState('');
  const [engineCc, setEngineCc] = useState('');
  const [fuelType, setFuelType] = useState('Petrol');
  const [transmission, setTransmission] = useState('Manual');
  const [condition, setCondition] = useState('Used');
  const [images, setImages] = useState<string[]>([]);

  const groupMeta = GROUPS.find((item) => item.value === group) || GROUPS[0];
  const isCars = group === 'cars';

  useEffect(() => {
    api.get<Meta>('/meta').then(setMeta).catch(() => {});
    if (user) {
      api.get<VerificationStatus>('/verify/status').then(setVerification).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (!editing || !user || !uid) return;
    let alive = true;
    setLoading(true);
    api
      .get<UserAdEdit>(`/user-ads/${uid}`)
      .then((ad) => {
        if (!alive) return;
        setTitle(ad.title || '');
        setDescription(ad.description || '');
        setPurpose(ad.purpose || 'for-sale');
        setGroup(ad.group || 'houses');
        setCategorySlug(ad.categorySlug || 'Houses_Property');
        setPrice(ad.price != null ? String(ad.price) : '');
        setCity(ad.city || 'Islamabad');
        setSector(ad.location || '');
        setAreaValue(ad.areaValue != null ? String(ad.areaValue) : ad.area ? (ad.area / 25.2929).toFixed(2) : '');
        setAreaUnit(ad.areaUnit || 'marla');
        setRooms(ad.rooms != null ? String(ad.rooms) : '');
        setBaths(ad.baths != null ? String(ad.baths) : '');
        if (ad.car) {
          const car = ad.car as Record<string, unknown>;
          setMake(String(car.make || ''));
          setModel(String(car.model || ''));
          setYear(car.year != null ? String(car.year) : '');
          setMileageKm(car.mileage_km != null ? String(car.mileage_km) : '');
          setEngineCc(car.engine_cc != null ? String(car.engine_cc) : '');
          setFuelType(String(car.fuel_type || 'Petrol'));
          setTransmission(String(car.transmission || 'Manual'));
          setCondition(String(car.condition || 'Used'));
        }
        setImages(Array.isArray(ad.images) ? ad.images : []);
        setAdStatus(ad.adStatus || 'draft');
      })
      .catch((err) => {
        toast(err instanceof ApiError ? err.message : 'Could not load this ad.', 'error');
        navigate('/my-ads', { replace: true });
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, [editing, uid, user, navigate, toast]);

  const cities = useMemo(() => {
    const set = new Set<string>(CITY_FALLBACK);
    meta?.cities?.forEach((item) => { if (item.city) set.add(item.city); });
    if (city) set.add(city);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [meta, city]);

  const changeGroup = (value: string) => {
    setGroup(value);
    const next = GROUPS.find((item) => item.value === value) || GROUPS[0];
    setCategorySlug(next.categories[0][0]);
    if (value === 'cars') setPurpose('for-sale');
  };

  const uploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = 10 - images.length;
    if (remaining <= 0) {
      toast('You can upload up to 10 photos.', 'error');
      return;
    }
    const chosen = Array.from(files).slice(0, remaining);
    setUploading(true);
    try {
      for (const file of chosen) {
        if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
          toast(`${file.name}: only JPG, PNG or WebP photos are allowed.`, 'error');
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          toast(`${file.name}: each photo must be 5 MB or smaller.`, 'error');
          continue;
        }
        const res = await api.upload<UploadResult>('/uploads?kind=ad_image', file);
        if (res.url) setImages((prev) => (prev.includes(res.url as string) ? prev : [...prev, res.url as string]));
      }
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not upload a photo.', 'error');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const save = async (activateAfter: boolean) => {
    if (title.trim().length < 5) return toast('Enter a title with at least 5 characters.', 'error');
    if (description.trim().length < 10) return toast('Enter a description with at least 10 characters.', 'error');
    if (!price || Number(price) <= 0) return toast('Enter a valid price in PKR.', 'error');
    if (!sector.trim()) return toast('Enter the sector, phase or location.', 'error');
    if (!isCars && (!areaValue || Number(areaValue) <= 0)) return toast('Enter the area.', 'error');
    if (isCars && (!make.trim() || !model.trim() || !year)) return toast('Enter car make, model and year.', 'error');

    const payload: Record<string, unknown> = {
      title: title.trim(),
      description: description.trim(),
      purpose,
      group,
      categorySlug,
      price: Number(price),
      city,
      location: sector.trim(),
      images,
    };
    if (isCars) {
      payload.make = make.trim();
      payload.model = model.trim();
      payload.year = Number(year);
      payload.mileageKm = mileageKm ? Number(mileageKm) : undefined;
      payload.engineCc = engineCc ? Number(engineCc) : undefined;
      payload.fuelType = fuelType;
      payload.transmission = transmission;
      payload.condition = condition;
    } else {
      payload.areaValue = Number(areaValue);
      payload.areaUnit = areaUnit;
      payload.rooms = rooms ? Number(rooms) : undefined;
      payload.baths = baths ? Number(baths) : undefined;
    }

    setSaving(true);
    try {
      const res = editing
        ? await api.put<{ uid: string; adStatus: string }>(`/user-ads/${uid}`, payload)
        : await api.post<{ uid: string; adStatus: string }>('/user-ads', payload);
      if (activateAfter) {
        try {
          await api.post(`/user-ads/${res.uid}/activate`);
          toast('Ad saved and is now live.', 'success');
          navigate(`/listing/${res.uid}`);
          return;
        } catch (err) {
          const message = err instanceof ApiError ? err.message : 'Ad saved as a draft, but could not be activated.';
          toast(message, 'error');
          navigate('/my-ads');
          if (err instanceof ApiError && err.status === 403) {
            window.setTimeout(() => window.location.assign('/verification'), 900);
          }
          return;
        }
      }
      toast(editing ? 'Ad updated.' : 'Draft saved.', 'success');
      navigate('/my-ads');
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not save the ad.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || (user && loading)) {
    return (
      <div className="container-x py-10">
        <div className="skeleton h-10 w-64" />
        <div className="mt-6 skeleton h-[520px]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon="saved"
          title="Sign in to post an ad"
          description="Use your Trufynd account to create an ad. Activating it requires a verified mobile number and an approved CNIC."
          action={<Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="btn-primary">Sign in</Link>}
        />
      </div>
    );
  }

  const canPost = Boolean(verification?.canPostAd);

  return (
    <div className="mx-auto w-full max-w-[1080px] px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/my-ads" className="inline-flex items-center gap-1 text-[11px] font-bold text-muted hover:text-forest">
            <ArrowLeft size={13} /> Back to my ads
          </Link>
          <span className="eyebrow mt-3 block"><Upload size={12} /> {editing ? 'Edit ad' : 'Post an ad'}</span>
          <h1 className="display mt-2 text-[34px] font-semibold leading-none sm:text-[42px]">
            {editing ? 'Update your ad' : 'Tell buyers what you have.'}
          </h1>
        </div>
        {editing && (
          <span className="border border-line bg-paper px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
            Status: {adStatus}
          </span>
        )}
      </div>

      {!canPost && (
        <div className="mt-5 flex flex-col gap-3 border border-caution/25 bg-caution-soft p-4 text-caution-deep sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldCheck size={17} className="mt-0.5 shrink-0" />
            <p className="text-[12px] font-semibold leading-5">
              You can save this ad as a draft now. To make it live, verify your mobile number and get your CNIC approved.
            </p>
          </div>
          <Link to="/verification" className="btn-primary btn-sm w-fit">Complete verification</Link>
        </div>
      )}

      <div className="mt-6 space-y-5">
        <section className="border border-line bg-cream p-5 sm:p-6">
          <p className="eyebrow">Basics</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="label">Ad title</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value.slice(0, 140))}
                maxLength={140}
                placeholder="e.g. 5 Marla house for sale in F-8/3 Islamabad"
                className="field"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="label">Description</span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value.slice(0, 4000))}
                rows={5}
                maxLength={4000}
                placeholder="Describe the property or car honestly: condition, features, nearby landmarks and why you are selling."
                className="field resize-y"
              />
              <span className="mt-1 block text-right text-[11px] text-muted">{description.length} / 4000</span>
            </label>
            <label className="block">
              <span className="label">Purpose</span>
              <select value={purpose} onChange={(event) => setPurpose(event.target.value)} className="field" disabled={isCars}>
                <option value="for-sale">For sale</option>
                {!isCars && <option value="for-rent">For rent</option>}
              </select>
            </label>
            <label className="block">
              <span className="label">Type</span>
              <select value={group} onChange={(event) => changeGroup(event.target.value)} className="field">
                {GROUPS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="label">Category</span>
              <select value={categorySlug} onChange={(event) => setCategorySlug(event.target.value)} className="field">
                {groupMeta.categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="label">Price (PKR)</span>
              <input
                value={price}
                onChange={(event) => setPrice(event.target.value.replace(/[^\d]/g, '').slice(0, 14))}
                inputMode="numeric"
                placeholder={isCars ? '3500000' : purpose === 'for-rent' ? '80000' : '50000000'}
                className="field"
              />
            </label>
          </div>
        </section>

        <section className="border border-line bg-cream p-5 sm:p-6">
          <p className="eyebrow"><MapPin size={12} /> Location</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">City</span>
              <select value={city} onChange={(event) => setCity(event.target.value)} className="field">
                {cities.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="label">Sector, phase or area</span>
              <input
                value={sector}
                onChange={(event) => setSector(event.target.value.slice(0, 160))}
                placeholder="e.g. F-8/3, DHA Phase 5, Gulberg"
                className="field"
              />
            </label>
          </div>
        </section>

        <section className="border border-line bg-cream p-5 sm:p-6">
          <p className="eyebrow">{isCars ? 'Car details' : 'Property details'}</p>
          {isCars ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block">
                <span className="label">Make</span>
                <input value={make} onChange={(event) => setMake(event.target.value.slice(0, 60))} placeholder="Toyota" className="field" />
              </label>
              <label className="block">
                <span className="label">Model</span>
                <input value={model} onChange={(event) => setModel(event.target.value.slice(0, 80))} placeholder="Corolla Altis" className="field" />
              </label>
              <label className="block">
                <span className="label">Year</span>
                <input value={year} onChange={(event) => setYear(event.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="2021" className="field" />
              </label>
              <label className="block">
                <span className="label">Mileage (km)</span>
                <input value={mileageKm} onChange={(event) => setMileageKm(event.target.value.replace(/\D/g, '').slice(0, 7))} inputMode="numeric" placeholder="45000" className="field" />
              </label>
              <label className="block">
                <span className="label">Engine (cc)</span>
                <input value={engineCc} onChange={(event) => setEngineCc(event.target.value.replace(/\D/g, '').slice(0, 5))} inputMode="numeric" placeholder="1800" className="field" />
              </label>
              <label className="block">
                <span className="label">Fuel</span>
                <select value={fuelType} onChange={(event) => setFuelType(event.target.value)} className="field">
                  {['Petrol', 'Diesel', 'Hybrid', 'Electric', 'CNG'].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="label">Transmission</span>
                <select value={transmission} onChange={(event) => setTransmission(event.target.value)} className="field">
                  {['Manual', 'Automatic'].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="label">Condition</span>
                <select value={condition} onChange={(event) => setCondition(event.target.value)} className="field">
                  {['Used', 'New', 'Reconditioned'].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="label">Area</span>
                <input
                  value={areaValue}
                  onChange={(event) => setAreaValue(event.target.value.replace(/[^\d.]/g, '').slice(0, 12))}
                  inputMode="decimal"
                  placeholder="5"
                  className="field"
                />
              </label>
              <label className="block">
                <span className="label">Unit</span>
                <select value={areaUnit} onChange={(event) => setAreaUnit(event.target.value)} className="field">
                  {AREA_UNITS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="label">Bedrooms <span className="font-normal normal-case text-muted">(optional)</span></span>
                <input
                  value={rooms}
                  onChange={(event) => setRooms(event.target.value.replace(/\D/g, '').slice(0, 2))}
                  inputMode="numeric"
                  placeholder="4"
                  className="field"
                />
              </label>
              <label className="block">
                <span className="label">Bathrooms <span className="font-normal normal-case text-muted">(optional)</span></span>
                <input
                  value={baths}
                  onChange={(event) => setBaths(event.target.value.replace(/\D/g, '').slice(0, 2))}
                  inputMode="numeric"
                  placeholder="4"
                  className="field"
                />
              </label>
            </div>
          )}
        </section>

        <section className="border border-line bg-cream p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow"><ImagePlus size={12} /> Photos</p>
              <p className="mt-2 text-[11.5px] text-muted">Add up to 10 real photos. The first photo is used as the cover.</p>
            </div>
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(event) => uploadFiles(event.target.files)}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading || images.length >= 10}
                className="btn-outline btn-sm"
              >
                {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                {uploading ? 'Uploading…' : 'Upload photos'}
              </button>
            </div>
          </div>

          {images.length === 0 ? (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-4 flex w-full flex-col items-center justify-center gap-2 border border-dashed border-line bg-paper px-5 py-10 text-center transition hover:border-forest/30"
            >
              <ImagePlus size={24} className="text-forest/50" />
              <span className="text-[12px] font-bold">Click to upload your first photo</span>
              <span className="text-[11px] text-muted">JPG, PNG or WebP · up to 5 MB each</span>
            </button>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {images.map((url, index) => (
                <div key={`${url}-${index}`} className="group relative overflow-hidden border border-line bg-paper">
                  <img src={safeImageUrl(url) || url} alt={`Ad photo ${index + 1}`} className="aspect-[4/3] w-full object-cover" />
                  {index === 0 && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 bg-forest px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
                      <Star size={10} fill="currentColor" /> Cover
                    </span>
                  )}
                  <div className="flex items-center justify-between gap-1 border-t border-line bg-cream p-1.5">
                    {index !== 0 ? (
                      <button
                        type="button"
                        onClick={() => setImages((prev) => [prev[index], ...prev.filter((_, i) => i !== index)])}
                        className="px-1.5 py-1 text-[10.5px] font-bold text-forest hover:underline"
                      >
                        Make cover
                      </button>
                    ) : <span className="px-1.5 py-1 text-[10.5px] font-semibold text-muted">Cover photo</span>}
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== index))}
                      className="grid h-7 w-7 place-items-center text-risk-deep hover:bg-risk-soft"
                      aria-label={`Remove photo ${index + 1}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="mt-3 text-[11px] text-muted">{images.length} / 10 photos</p>
        </section>
      </div>

      <div className="mt-6 flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Link to="/my-ads" className="btn-outline">Cancel</Link>
        <button type="button" onClick={() => save(false)} disabled={saving || uploading} className="btn-outline">
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          {editing ? 'Save changes' : 'Save draft'}
        </button>
        <button type="button" onClick={() => save(true)} disabled={saving || uploading} className="btn-primary">
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
          Save &amp; activate
        </button>
      </div>
      {!canPost && (
        <p className="mt-2 text-right text-[11px] text-muted">
          “Save &amp; activate” will ask you to finish mobile + CNIC verification if it is not complete.
        </p>
      )}
    </div>
  );
}
