import { useState, useCallback, useEffect } from 'react';
import { api } from '../api/api';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import styles from './Modal.module.css';
import { useAuth } from '../context/AuthContext';

// Fix leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const CATEGORIES = [
  { id: 1, name: 'Engineering Tools' },
  { id: 2, name: 'Arts Tools' },
  { id: 3, name: 'Dentistry Tools' },
  { id: 4, name: 'Medical Tools' },
  { id: 5, name: 'Applied Arts Tools' },
  { id: 6, name: 'Architecture Tools' },
  { id: 7, name: 'Pharmacy Tools' },
  { id: 8, name: 'Computer Science' },
  { id: 9, name: 'Textbooks' },
  { id: 10, name: 'Stationery' },
];

const UNIVERSITIES = [
  { id: 1, name: 'Ain Shams University' },
  { id: 2, name: 'Cairo University' },
  { id: 3, name: 'Helwan University' },
  { id: 4, name: 'Alexandria University' },
  { id: 5, name: 'Mansoura University' },
  { id: 6, name: 'Assiut University' },
  { id: 7, name: 'American University in Cairo' },
  { id: 8, name: 'German University in Cairo' }
];

const FACULTIES = [
  'Engineering', 'Medicine', 'Dentistry', 'Pharmacy', 'Science', 'Computer Science', 'Applied Arts', 'Fine Arts', 'Architecture', 'Commerce', 'Law', 'Agriculture', 'Arts'
];



export default function ToolFormWizard({ initialData, isEdit, onClose, onSuccess }) {
  const { user } = useAuth();
  const isPremium = user?.accountType === 'premium';
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const getVal = (keyPascal, keyCamel, defaultVal) => {
    if (!initialData) return defaultVal;
    if (initialData[keyPascal] !== undefined) return initialData[keyPascal];
    if (initialData[keyCamel] !== undefined) return initialData[keyCamel];
    return defaultVal;
  };

  const initialFormState = {
    Title: getVal('Title', 'title', ''),
    CategoryId: getVal('CategoryId', 'categoryId', 1),
    Description: getVal('Description', 'description', ''),
    Quantity: getVal('Quantity', 'quantity', 1),
    AvailableUntil: getVal('AvailableUntil', 'availableUntil', '') ? new Date(getVal('AvailableUntil', 'availableUntil')).toISOString().split('T')[0] : '',
    
    ItemCondition: getVal('ItemCondition', 'itemCondition', 'good'),
    ConditionNotes: getVal('ConditionNotes', 'conditionNotes', ''),
    UniversityId: getVal('UniversityId', 'universityId', ''),
    FacultyName: getVal('FacultyName', 'facultyName', ''),
    LocationLat: getVal('LocationLat', 'locationLat', null),
    LocationLng: getVal('LocationLng', 'locationLng', null),
    LocationText: getVal('LocationText', 'locationText', ''),
    
    AcceptsPoints: getVal('AcceptsPoints', 'acceptsPoints', true),
    AcceptsCash: getVal('AcceptsCash', 'acceptsCash', false),
    AcceptsItemSwap: getVal('AcceptsItemSwap', 'acceptsItemSwap', false),
    AcceptsCard: getVal('AcceptsCard', 'acceptsCard', false),
    SwapFor: getVal('SwapFor', 'swapFor', ''),
    PointValue: getVal('PointValue', 'pointValue', 0),
    CashPrice: getVal('CashPrice', 'cashPrice', ''),
    
    AvailabilityStatus: getVal('AvailabilityStatus', 'availabilityStatus', 'available'),
    IsFree: getVal('AvailabilityStatus', 'availabilityStatus', 'available') === 'free_item'
  };

  const [originalData] = useState(initialFormState);
  const [formData, setFormData] = useState(initialFormState);
  const [isDirty, setIsDirty] = useState(false);

  const [imageAction, setImageAction] = useState(isEdit && getVal('ImageUrl', 'imageUrl', '') ? 'keep' : 'upload');
  const [imageFiles, setImageFiles] = useState([]);
  const [previews, setPreviews] = useState(getVal('ImageUrl', 'imageUrl', '') ? [getVal('ImageUrl', 'imageUrl', '')] : []);
  
  // If editing, load additional images into previews
  useEffect(() => {
    if (isEdit && initialData) {
      const mainImg = getVal('ImageUrl', 'imageUrl', '');
      const addImgs = getVal('AdditionalImages', 'additionalImages', []);
      const allImgs = [];
      if (mainImg) allImgs.push(mainImg);
      if (addImgs && addImgs.length > 0) allImgs.push(...addImgs);
      setPreviews(allImgs);
      if (allImgs.length > 0) setImageAction('keep');
    }
  }, [isEdit, initialData]);

  const handleClose = () => {
    if (isDirty) {
      if (!window.confirm("You have unsaved changes. Are you sure you want to close?")) return;
    }
    onClose();
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setIsDirty(true);
    setFormData(prev => {
      const updated = { ...prev, [name]: type === 'checkbox' ? checked : value };
      if (name === 'IsFree') {
         if (checked) {
           updated.PointValue = 0;
           updated.CashPrice = 0;
           updated.AvailabilityStatus = 'free_item';
         } else {
           updated.AvailabilityStatus = 'available';
         }
      }
      return updated;
    });
  };

  const handleImageDrop = useCallback((e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      setImageFiles(prev => [...prev, ...files]);
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setPreviews(prev => [...prev, ...newPreviews]);
      setIsDirty(true);
      setImageAction('upload');
    }
  }, []);

  const handleImageSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      setImageFiles(prev => [...prev, ...files]);
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setPreviews(prev => [...prev, ...newPreviews]);
      setIsDirty(true);
      setImageAction('upload');
    }
  };

  const handleMapClick = (latlng) => {
    setFormData(prev => ({ ...prev, LocationLat: latlng.lat, LocationLng: latlng.lng }));
    setIsDirty(true);
  };

  const handleAiDescription = async () => {
    if (!formData.Title) return alert('Please enter a Title first.');
    setFormData(prev => ({ ...prev, Description: 'Generating...' }));
    try {
      const r = await api.generateAiDescription(formData.Title, formData.ItemCondition);
      if (r.ok) {
        const d = await r.json();
        setFormData(prev => ({ ...prev, Description: d.description }));
        setIsDirty(true);
      }
    } catch { setFormData(prev => ({ ...prev, Description: '' })); }
  };

  const handleGetExactLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData(prev => ({ ...prev, LocationLat: pos.coords.latitude, LocationLng: pos.coords.longitude }));
          setIsDirty(true);
        },
        (err) => alert('Unable to retrieve your location: ' + err.message)
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  const handleSubmit = async () => {
    if (!formData.Title || formData.Title.trim() === '') {
      setError('Title is mandatory.');
      return;
    }
    if (!formData.Description || formData.Description.trim() === '') {
      setError('Description is mandatory.');
      return;
    }
    if (!formData.UniversityId) {
      setError('University is mandatory.');
      return;
    }
    if (!formData.FacultyName || formData.FacultyName.trim() === '') {
      setError('Faculty is mandatory.');
      return;
    }
    if (!formData.FacultyName || formData.FacultyName.trim() === '') {
      setError('Faculty is mandatory.');
      return;
    }
    if (!formData.IsFree) {
      if (!formData.AcceptsPoints && !formData.AcceptsCash && !formData.AcceptsItemSwap) {
        setError('Please select at least one accepted method (Points, Cash, or Item Swap), or list for free.');
        return;
      }
      if (formData.AcceptsPoints && (!formData.PointValue || formData.PointValue <= 0)) {
        setError('Point Value is required and must be greater than 0.');
        return;
      }
      if (formData.AcceptsCash && (!formData.CashPrice || formData.CashPrice <= 0)) {
        setError('Cash Price is required and must be greater than 0.');
        return;
      }
    }
    if (imageFiles.length === 0 && imageAction === 'upload' && (!initialData || !initialData.ImageUrl)) {
      setError('An image is mandatory for your tool listing.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let finalImageUrl = imageAction === 'keep' ? getVal('ImageUrl', 'imageUrl', '') : '';
      let additionalImageUrls = imageAction === 'keep' ? getVal('AdditionalImages', 'additionalImages', []) : [];
      
      if (imageFiles.length > 0 && imageAction === 'upload') {
        const uploadedUrls = [];
        for (const file of imageFiles) {
           const uploadRes = await api.uploadImage(file);
           if (uploadRes.ok) {
             const uploadData = await uploadRes.json();
             uploadedUrls.push(uploadData.url);
           } else {
             throw new Error('Image upload failed.');
           }
        }
        if (uploadedUrls.length > 0) {
           finalImageUrl = uploadedUrls[0];
           additionalImageUrls = uploadedUrls.slice(1);
        }
      }

      const payload = {
        ...formData,
        ImageUrl: finalImageUrl,
        AdditionalImages: additionalImageUrls,
        CategoryId: parseInt(formData.CategoryId, 10),
        Quantity: parseInt(formData.Quantity, 10),
        PointValue: parseFloat(formData.PointValue) || 0,
        CashPrice: formData.CashPrice ? parseFloat(formData.CashPrice) : null,
        UniversityId: formData.UniversityId ? parseInt(formData.UniversityId, 10) : null,
        AvailableUntil: formData.AvailableUntil ? new Date(formData.AvailableUntil).toISOString() : null
      };

      let finalPayload = payload;
      if (isEdit) {
        // Compare with originalData
        finalPayload = {};
        for (const key in payload) {
          if (payload[key] !== originalData[key]) {
            finalPayload[key] = payload[key];
          }
        }
        // Also check if image changed
        if (imageAction === 'upload') {
          finalPayload.ImageUrl = finalImageUrl;
          finalPayload.AdditionalImages = additionalImageUrls;
        }
        
        if (Object.keys(finalPayload).length === 0) {
          alert("No changes made.");
          setLoading(false);
          return;
        }
      }

      const r = isEdit ? await api.updateTool(initialData.Id || initialData.toolId, finalPayload) : await api.createTool(finalPayload);
      const data = await r.json();

      if (r.ok) {
        if (!isEdit && data.approvalStatus === 'pending') {
          alert("Your listing has been submitted and is pending admin approval. We'll notify you once it's reviewed.");
        } else if (!isEdit && data.approvalStatus === 'approved') {
          alert("Your listing has been successfully submitted and is now live!");
        } else if (isEdit) {
          alert("Tool updated successfully");
        }
        onSuccess?.();
        onClose();
      } else {
        setError(data.error || 'Failed to save tool.');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose} style={{ background: 'rgba(0,0,0,0.6)', }}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: '850px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '20px', padding: 0 }}>
        
        <div style={{ padding: '32px 40px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card)', borderRadius: '20px 20px 0 0', position: 'sticky', top: 0, zIndex: 10 }}>
          <h2 style={{ margin: 0 }}>{isEdit ? `Edit Tool — ${initialData.title || initialData.Title || 'Untitled'}` : 'Add New Tool'}</h2>
          <button className={styles.close} onClick={handleClose} style={{ position: 'static' }}>&times;</button>
        </div>

        <div style={{ display: 'flex', background: 'var(--bg-body)', padding: '16px 40px' }}>
          {[1,2,3].map(s => (
            <div key={s} style={{ flex: 1, height: '4px', background: step >= s ? 'var(--p)' : 'var(--border)', margin: '0 4px', borderRadius: '2px', transition: 'background 0.3s' }} />
          ))}
        </div>

        <div style={{ padding: '40px' }}>
          {isEdit && user?.role !== 'admin' && user?.Role !== 'admin' && !user?.isTrustedSeller && !user?.IsTrustedSeller && (
            <div style={{ background: '#fffbeb', border: '1px solid #f59e0b', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '20px' }}>⚠️</span>
              <p style={{ margin: 0, color: '#b45309', fontSize: '14px', lineHeight: 1.5 }}>
                <strong>Note:</strong> Editing this listing will send it for admin re-approval before it goes live again.
              </p>
            </div>
          )}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeIn 0.3s ease' }}>
              <h3 style={{ margin: 0, color: 'var(--text-main)' }}>Step 1: Basics</h3>
              <div className={styles.fg}>
                <label>Title *</label>
                <input name="Title" required value={formData.Title} onChange={handleChange} placeholder="Tool Title" />
              </div>
              <div className={styles.fg}>
                <label>Category *</label>
                <select name="CategoryId" value={formData.CategoryId} onChange={handleChange}>
                  {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className={styles.fg}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label>Description *</label>
                  <button type="button" onClick={handleAiDescription} style={{ fontSize: '12px', background: 'none', border: 'none', color: 'var(--p)', cursor: 'pointer', fontWeight: 'bold' }}>✨ AI Generate</button>
                </div>
                <textarea name="Description" required value={formData.Description} onChange={handleChange} placeholder="Tool Description" rows={3} />
              </div>
              <div className={styles.frow}>
                <div className={styles.fg}>
                  <label>Quantity Available</label>
                  <input type="number" name="Quantity" value={formData.Quantity} onChange={handleChange} min="1" />
                </div>
                <div className={styles.fg}>
                  <label>Available Until (Optional)</label>
                  <input type="date" name="AvailableUntil" value={formData.AvailableUntil} onChange={handleChange} />
                </div>
              </div>
              <div className={styles.fg}>
                <label>Image Upload</label>
                
                {isEdit && getVal('ImageUrl', 'imageUrl', '') && (
                  <div style={{ marginBottom: '16px', display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input type="radio" name="imageAction" checked={imageAction === 'keep'} onChange={() => setImageAction('keep')} />
                      Keep current image
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input type="radio" name="imageAction" checked={imageAction === 'upload'} onChange={() => setImageAction('upload')} />
                      Upload new image
                    </label>
                  </div>
                )}

                {imageAction === 'keep' && isEdit && previews.length > 0 ? (
                  <div style={{ border: '1px solid var(--border)', borderRadius: '12px', padding: '8px', textAlign: 'center', background: 'var(--bg-body)' }}>
                    <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '4px' }}>
                      {previews.map((p, i) => (
                        <img key={i} src={p} alt={`Current ${i+1}`} style={{ height: '150px', objectFit: 'contain', borderRadius: '8px' }} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div 
                    onDragOver={(e) => e.preventDefault()} 
                    onDrop={handleImageDrop}
                    style={{ border: '2px dashed var(--border)', borderRadius: '12px', padding: '20px', textAlign: 'center', cursor: 'pointer', background: previews.length > 0 ? 'var(--bg-body)' : 'var(--bg-card)' }}
                    onClick={() => document.getElementById('file-upload').click()}
                  >
                    {previews.length > 0 ? (
                      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '4px' }}>
                        {previews.map((p, i) => (
                          <img key={i} src={p} alt={`Preview ${i+1}`} style={{ height: '150px', objectFit: 'contain', borderRadius: '8px' }} />
                        ))}
                      </div>
                    ) : (
                      <div style={{ color: 'var(--text-muted)' }}>Drag & Drop images here, or click to select</div>
                    )}
                    <input id="file-upload" type="file" multiple accept="image/*" onChange={handleImageSelect} style={{ display: 'none' }} />
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeIn 0.3s ease' }}>
              <h3 style={{ margin: 0, color: 'var(--text-main)' }}>Step 2: Condition & Location</h3>
              <div className={styles.frow}>
                <div className={styles.fg}>
                  <label>Condition *</label>
                  <select name="ItemCondition" value={formData.ItemCondition} onChange={handleChange}>
                    <option value="new">New</option>
                    <option value="like_new">Like New</option>
                    <option value="good">Good</option>
                    <option value="fair">Fair</option>
                    <option value="used">Used</option>
                  </select>
                </div>
                <div className={styles.fg}>
                  <label>Condition Notes (Optional)</label>
                  <input name="ConditionNotes" value={formData.ConditionNotes} onChange={handleChange} placeholder="Condition Notes" />
                </div>
              </div>
              <div className={styles.frow}>
                <div className={styles.fg}>
                  <label>University *</label>
                  <select name="UniversityId" required value={formData.UniversityId} onChange={handleChange}>
                    <option value="">Select University...</option>
                    {UNIVERSITIES.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
                <div className={styles.fg}>
                  <label>Faculty / Department *</label>
                  <select name="FacultyName" required value={formData.FacultyName} onChange={handleChange}>
                    <option value="">Select Faculty...</option>
                    {FACULTIES.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>
              <div className={styles.fg}>
                <label>Exact Location (Optional)</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input 
                    name="LocationText" 
                    value={formData.LocationText} 
                    onChange={handleChange} 
                    placeholder="Exact Location" 
                    style={{ flex: 1 }}
                  />
                  <button 
                    type="button" 
                    onClick={handleGetExactLocation}
                    style={{ 
                      padding: '0 16px', 
                      background: formData.LocationLat ? '#dcfce7' : '#e0e7ff', 
                      color: formData.LocationLat ? '#166534' : '#4f46e5', 
                      border: 'none', 
                      borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', whiteSpace: 'nowrap'
                    }}
                  >
                    {formData.LocationLat ? '✅ Location Saved' : '📍 Use Current Location'}
                  </button>
                </div>
                <p style={{ margin: '8px 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>Type specific details, and optionally share your exact location so others can find you nearby.</p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeIn 0.3s ease' }}>
              <h3 style={{ margin: 0, color: 'var(--text-main)' }}>Step 3: Swap Preferences</h3>
              
              <div className={styles.fg}>
                <label style={{ fontSize: '16px', marginBottom: '12px', display: 'block' }}>I accept:</label>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  
                  {/* Points Card */}
                  <label style={{ 
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', 
                    cursor: 'pointer', background: formData.AcceptsPoints ? 'rgba(108, 99, 255, 0.05)' : 'var(--bg-body)', 
                    padding: '16px 20px', borderRadius: '16px', border: formData.AcceptsPoints ? '2px solid #6c63ff' : '2px solid var(--border)', 
                    transition: 'all 0.2s ease', flex: 1, minWidth: '100px',
                    boxShadow: formData.AcceptsPoints ? '0 4px 12px rgba(108, 99, 255, 0.15)' : 'none'
                  }}>
                    <input type="checkbox" name="AcceptsPoints" checked={formData.AcceptsPoints} onChange={handleChange} style={{ display: 'none' }} />
                    <span style={{ fontSize: '28px' }}>⭐</span>
                    <span style={{ fontWeight: 'bold', color: formData.AcceptsPoints ? '#6c63ff' : 'var(--text-main)' }}>Points</span>
                  </label>

                  {/* Cash Card */}
                  <label style={{ 
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', 
                    cursor: 'pointer', background: formData.AcceptsCash ? 'rgba(16, 185, 129, 0.05)' : 'var(--bg-body)', 
                    padding: '16px 20px', borderRadius: '16px', border: formData.AcceptsCash ? '2px solid #10b981' : '2px solid var(--border)', 
                    transition: 'all 0.2s ease', flex: 1, minWidth: '100px',
                    boxShadow: formData.AcceptsCash ? '0 4px 12px rgba(16, 185, 129, 0.15)' : 'none'
                  }}>
                    <input type="checkbox" name="AcceptsCash" checked={formData.AcceptsCash} onChange={handleChange} style={{ display: 'none' }} />
                    <span style={{ fontSize: '28px' }}>💵</span>
                    <span style={{ fontWeight: 'bold', color: formData.AcceptsCash ? '#10b981' : 'var(--text-main)' }}>Cash</span>
                  </label>

                  {/* Item Swap Card */}
                  <label style={{ 
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', 
                    cursor: 'pointer', background: formData.AcceptsItemSwap ? 'rgba(245, 158, 11, 0.05)' : 'var(--bg-body)', 
                    padding: '16px 20px', borderRadius: '16px', border: formData.AcceptsItemSwap ? '2px solid #f59e0b' : '2px solid var(--border)', 
                    transition: 'all 0.2s ease', flex: 1, minWidth: '100px',
                    boxShadow: formData.AcceptsItemSwap ? '0 4px 12px rgba(245, 158, 11, 0.15)' : 'none'
                  }}>
                    <input type="checkbox" name="AcceptsItemSwap" checked={formData.AcceptsItemSwap} onChange={handleChange} style={{ display: 'none' }} />
                    <span style={{ fontSize: '28px' }}>🔄</span>
                    <span style={{ fontWeight: 'bold', color: formData.AcceptsItemSwap ? '#f59e0b' : 'var(--text-main)' }}>Item Swap</span>
                  </label>

                </div>
              </div>

              {formData.AcceptsCash && (
                <div style={{ marginLeft: '16px', paddingLeft: '16px', borderLeft: '3px solid #10b981', animation: 'fadeIn 0.3s ease', marginBottom: '16px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontWeight: '600', color: 'var(--text-main)', fontSize: '14px', userSelect: 'none' }}>
                    <div style={{ position: 'relative', width: '40px', height: '22px', background: formData.AcceptsCard ? '#10b981' : 'var(--border)', borderRadius: '30px', transition: 'background 0.3s' }}>
                        <div style={{ position: 'absolute', top: '2px', left: formData.AcceptsCard ? '20px' : '2px', width: '18px', height: '18px', background: '#fff', borderRadius: '50%', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
                    </div>
                    <input type="checkbox" name="AcceptsCard" checked={formData.AcceptsCard} onChange={handleChange} style={{ display: 'none' }} />
                    <span>Also accept Visa/Card? 💳</span>
                  </label>
                </div>
              )}

              {formData.AcceptsItemSwap && (
                <div className={styles.fg} style={{ marginLeft: '16px', paddingLeft: '16px', borderLeft: '2px solid var(--border)', animation: 'fadeIn 0.3s ease' }}>
                  <label>What do you want in return?</label>
                  <input name="SwapFor" value={formData.SwapFor} onChange={handleChange} placeholder="Items you want to swap for" />
                </div>
              )}

              <div style={{ padding: '16px', background: 'rgba(52, 211, 153, 0.1)', border: '2px solid #34d399', borderRadius: '12px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => handleChange({ target: { name: 'IsFree', type: 'checkbox', checked: !formData.IsFree } })}>
                <input type="checkbox" name="IsFree" checked={formData.IsFree} readOnly style={{ width: '20px', height: '20px', cursor: 'pointer' }} />
                <div>
                  <div style={{ fontWeight: 'bold', color: '#10b981', fontSize: '16px' }}>List for Free! 🎁</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Give back to the community. No points or cash required.</div>
                </div>
              </div>

              {!formData.IsFree && (
                <div className={styles.frow}>
                    {formData.AcceptsPoints && (
                      <div className={styles.fg}>
                        <label>Point Value *</label>
                        <input type="number" required name="PointValue" value={formData.PointValue} onChange={handleChange} min="1" />
                      </div>
                    )}
                    {formData.AcceptsCash && (
                      <div className={styles.fg}>
                        <label>Cash Price (EGP) *</label>
                        <input type="number" required name="CashPrice" value={formData.CashPrice} onChange={handleChange} min="1" />
                      </div>
                    )}
                </div>
              )}
              {error && <div className={styles.msgErr}>{error}</div>}
            </div>
          )}
        </div>

        <div style={{ padding: '24px', borderTop: '1px solid var(--border)', display: 'flex', gap: '16px', background: 'var(--bg-card)', borderRadius: '0 0 20px 20px' }}>
          <button 
            className={styles.fbtn} 
            onClick={() => setStep(prev => Math.max(1, prev - 1))}
            style={{ flex: 1, background: '#e2e8f0', color: '#64748b', boxShadow: 'none', visibility: step === 1 ? 'hidden' : 'visible' }}
          >
            Back
          </button>
          
          {step < 3 ? (
            <button 
              className={styles.fbtn} 
              style={{ flex: 1 }}
              onClick={() => {
                if (step === 1) {
                  if (!formData.Title) { alert('Title is required'); return; }
                  if (!formData.Description) { alert('Description is required'); return; }
                  if (!isEdit && imageFiles.length === 0 && previews.length === 0) { alert('Image is required'); return; }
                }
                if (step === 2) {
                  if (!formData.UniversityId) { alert('University is required'); return; }
                  if (!formData.FacultyName) { alert('Faculty is required'); return; }
                }
                setStep(prev => Math.min(3, prev + 1));
              }}
            >
              Next
            </button>
          ) : (
            <button 
              className={styles.fbtn} 
              style={{ flex: 1, background: 'linear-gradient(135deg, #10b981, #34d399)' }}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Finish & Upload'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
