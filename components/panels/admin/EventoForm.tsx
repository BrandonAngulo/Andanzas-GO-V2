import React, { useState, useEffect } from 'react';
import { Evento } from '../../../types';
import { eventsService } from '../../../services/events.service';
import { sitesService } from '../../../services/sites.service';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Textarea } from '../../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Save, ArrowLeft, Loader2, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { ImagePositioner, normalizeImagePosition } from '../../shared/ImagePositioner';
import { uploadPublicImage } from '../../../lib/media-upload';

/** ISO (UTC) -> valor de <input type="datetime-local"> en hora local del navegador. */
const toLocalInput = (iso?: string | null): string => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** Valor de datetime-local (hora local) -> ISO con zona, para guardar el instante correcto. */
const fromLocalInput = (value?: string | null): string | null => {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

interface EventoFormProps {
    eventId?: string | null;
    onClose: () => void;
    onSaved: () => void;
}

export const EventoForm: React.FC<EventoFormProps> = ({ eventId, onClose, onSaved }) => {
    const [loading, setLoading] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [sites, setSites] = useState<{id: string, nombre: string}[]>([]);
    const [formData, setFormData] = useState<Partial<Evento>>({
        titulo: '',
        fecha: toLocalInput(new Date().toISOString()),
        lugar: '',
        resumen: '',
        descripcion: '',
        img: '',
        status: 'draft',
        quienes_lideran: '',
        que_permiten: '',
        curiosidades: '',
        como_participar: '',
        siteId: '',
        organizer: null
    });

    useEffect(() => {
        loadDependencies();
        if (eventId) {
            loadEvent(eventId);
        }
    }, [eventId]);

    const loadDependencies = async () => {
        const allSites = await sitesService.getAllAdmin();
        setSites(allSites.map(s => ({ id: s.id, nombre: s.nombre })));
    };

    const loadEvent = async (id: string) => {
        setLoading(true);
        const data = await eventsService.getById(id);
        if (data) {
            // Las fechas se editan en hora local (Cali) y se guardan como instante con zona
            setFormData({ ...data, fecha: toLocalInput(data.fecha), ends_at: toLocalInput(data.ends_at) });
        }
        setLoading(false);
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setUploadingImage(true);
            const publicUrl = await uploadPublicImage(file, 'events', 'evento');

            setFormData(prev => ({ ...prev, img: publicUrl }));
            toast.success("Imagen subida exitosamente");
        } catch (error: any) {
            console.error(error);
            toast.error("Error al subir imagen: " + error.message);
        } finally {
            setUploadingImage(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload: Partial<Evento> = {
                ...formData,
                fecha: fromLocalInput(formData.fecha) ?? formData.fecha,
                ends_at: fromLocalInput(formData.ends_at),
            };
            const saved = eventId
                ? await eventsService.update(eventId, payload)
                : await eventsService.create({ ...payload, id: crypto.randomUUID() } as Evento);
            if (!saved) {
                toast.error('No se pudo guardar el evento. Revisá los datos (enlaces con https://, precios y fechas coherentes).');
                return;
            }
            onSaved();
        } catch (error) {
            console.error("Error saving event:", error);
            toast.error("Error al guardar el evento.");
        } finally {
            setLoading(false);
        }
    };

    if (loading && eventId) {
        return <div className="p-10 text-center text-muted-foreground">Cargando evento...</div>;
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl bg-card p-6 rounded-2xl border border-border">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                <Button type="button" variant="ghost" size="icon" onClick={onClose}>
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                    <h2 className="text-2xl font-bold">{eventId ? 'Editar Evento' : 'Nuevo Evento'}</h2>
                    <p className="text-muted-foreground text-sm">Gestiona la información de este evento cultural.</p>
                </div>
                <div className="ml-auto">
                    <Button type="submit" disabled={loading}>
                        <Save className="w-4 h-4 mr-2" />
                        {loading ? 'Guardando...' : 'Guardar'}
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="basic">Información Básica</TabsTrigger>
                    <TabsTrigger value="details">Detalles y Logística</TabsTrigger>
                    <TabsTrigger value="english">English</TabsTrigger>
                </TabsList>

                {/* BASIC INFO */}
                <TabsContent value="basic" className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Título *</label>
                            <Input required name="titulo" value={formData.titulo || ''} onChange={handleChange} placeholder="Ej: Salsa al Parque" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Fecha y Hora *</label>
                            <Input required type="datetime-local" name="fecha" value={formData.fecha || ''} onChange={handleChange} />
                        </div>
                        
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Lugar (Texto) *</label>
                            <Input required name="lugar" value={formData.lugar || ''} onChange={handleChange} placeholder="Ej: Teatro Municipal" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Vincular a Sitio Turístico (Opcional)</label>
                            <select 
                                name="siteId" 
                                value={formData.siteId || ''} 
                                onChange={handleChange}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none"
                            >
                                <option value="">Ninguno</option>
                                {sites.map(s => (
                                    <option key={s.id} value={s.id}>{s.nombre}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Resumen *</label>
                            <Input required name="resumen" value={formData.resumen || ''} onChange={handleChange} placeholder="Descripción muy breve..." />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Descripción Completa *</label>
                            <Textarea required name="descripcion" value={formData.descripcion || ''} onChange={handleChange} rows={4} placeholder="Toda la información del evento..." />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Imagen del Evento (Banner) *</label>
                            <div className="flex gap-4 items-center">
                                {formData.img && (
                                    <div className="w-32 h-20 rounded-md overflow-hidden border">
                                        <img src={formData.img} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                )}
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Input 
                                            type="file" 
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            disabled={uploadingImage}
                                            className="cursor-pointer"
                                        />
                                        {uploadingImage && <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
                                    </div>
                                    <Input required name="img" value={formData.img || ''} onChange={handleChange} placeholder="O ingresa la URL directamente..." />
                                </div>
                            </div>
                            {formData.img && (
                                <div className="rounded-xl border border-border/70 bg-muted/30 p-3">
                                    <p className="mb-2 text-xs font-medium text-muted-foreground">Encuadre (arrastrá + zoom): así se recorta en tarjetas y ficha del evento.</p>
                                    <ImagePositioner
                                        imageUrl={formData.img}
                                        value={normalizeImagePosition(formData.image_position)}
                                        onChange={(pos) => setFormData(prev => ({ ...prev, image_position: pos }))}
                                        aspectClassName="aspect-[16/9]"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Estado Editorial</label>
                            <select 
                                name="status" 
                                value={formData.status || 'draft'} 
                                onChange={handleChange}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none"
                            >
                                <option value="draft">Borrador (Oculto)</option>
                                <option value="published">Publicado</option>
                                <option value="archived">Archivado</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Marca de Andanzas</label>
                            <select
                                value={formData.organizer || ''}
                                onChange={(e) => setFormData(prev => ({ ...prev, organizer: e.target.value === 'Andanzas Centro Cultural' ? 'Andanzas Centro Cultural' : null }))}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none"
                            >
                                <option value="">Ninguna (evento de la agenda o de un aliado)</option>
                                <option value="Andanzas Centro Cultural">Andanzas Centro Cultural (actividad desarrollada por Andanzas)</option>
                            </select>
                            <p className="text-xs text-muted-foreground">Quién organiza la actividad se escribe en «¿Quiénes lideran?», pestaña Detalles.</p>
                        </div>
                    </div>
                </TabsContent>

                {/* DETAILS & LOGISTICS */}
                <TabsContent value="details" className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">¿Quiénes lideran?</label>
                            <Input name="quienes_lideran" value={formData.quienes_lideran || ''} onChange={handleChange} placeholder="Organizadores, artistas..." />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">¿Qué permiten?</label>
                            <Input name="que_permiten" value={formData.que_permiten || ''} onChange={handleChange} placeholder="Impacto cultural..." />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">¿Cómo asistir o inscribirse?</label>
                            <Textarea name="como_participar" value={formData.como_participar || ''} onChange={handleChange} rows={2} placeholder="Entrada libre, inscripción previa, llevar documento..." />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Curiosidades</label>
                            <Textarea name="curiosidades" value={formData.curiosidades || ''} onChange={handleChange} rows={2} placeholder="Datos curiosos sobre el evento..." />
                        </div>

                        <div className="md:col-span-2 border-t pt-4">
                            <h3 className="text-sm font-bold">Cuándo, cuánto y cómo</h3>
                            <p className="text-xs text-muted-foreground">Todo es opcional: lo que no se llene no se muestra. Estos datos alimentan los filtros y las recomendaciones.</p>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Hora de finalización</label>
                            <Input type="datetime-local" name="ends_at" value={formData.ends_at || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Modalidad</label>
                            <select name="modality" value={formData.modality || ''} onChange={handleChange} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none">
                                <option value="">No informada</option>
                                <option value="presencial">Presencial</option>
                                <option value="virtual">Virtual</option>
                                <option value="hibrido">Híbrido</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Entrada</label>
                            <select
                                value={formData.is_free === true ? 'free' : formData.is_free === false ? 'paid' : ''}
                                onChange={(e) => setFormData(prev => ({ ...prev, is_free: e.target.value === 'free' ? true : e.target.value === 'paid' ? false : null }))}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none"
                            >
                                <option value="">No informada</option>
                                <option value="free">Gratuita</option>
                                <option value="paid">De pago</option>
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold">Precio desde (COP)</label>
                                <Input type="number" min={0} name="price_min" value={formData.price_min ?? ''} onChange={handleChange} placeholder="25000" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold">Precio hasta (COP)</label>
                                <Input type="number" min={0} name="price_max" value={formData.price_max ?? ''} onChange={handleChange} placeholder="60000" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Público recomendado</label>
                            <Input name="audience" value={formData.audience || ''} onChange={handleChange} placeholder="Familias, jóvenes, adultos..." />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold">Edad mínima</label>
                                <Input type="number" min={0} max={99} name="min_age" value={formData.min_age ?? ''} onChange={handleChange} placeholder="0" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold">Cupo</label>
                                <Input type="number" min={1} name="capacity" value={formData.capacity ?? ''} onChange={handleChange} placeholder="200" />
                            </div>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Accesibilidad</label>
                            <Input name="accessibility" value={formData.accessibility || ''} onChange={handleChange} placeholder="Rampa de acceso, baños adaptados, interpretación en lengua de señas..." />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Enlace oficial (inscripción o entradas)</label>
                            <Input type="url" name="registration_url" value={formData.registration_url || ''} onChange={handleChange} placeholder="https://..." />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Texto del botón</label>
                            <Input name="registration_label" value={formData.registration_label || ''} onChange={handleChange} placeholder="Inscribirme, Comprar entrada, Ver programación..." />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Fuente del dato (enlace)</label>
                            <Input type="url" name="source_url" value={formData.source_url || ''} onChange={handleChange} placeholder="https://... de donde se verificó la información" />
                        </div>
                    </div>
                </TabsContent>

                {/* ENGLISH */}
                <TabsContent value="english" className="space-y-4 pt-4">
                    <p className="text-xs text-muted-foreground">Versión en inglés que ve quien usa la app en inglés. Lo que quede vacío se muestra en español.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Title</label>
                            <Input name="titulo_en" value={formData.titulo_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Place</label>
                            <Input name="lugar_en" value={formData.lugar_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Summary</label>
                            <Input name="resumen_en" value={formData.resumen_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Full description</label>
                            <Textarea name="descripcion_en" value={formData.descripcion_en || ''} onChange={handleChange} rows={4} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Who leads it</label>
                            <Input name="quienes_lideran_en" value={formData.quienes_lideran_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">What it makes possible</label>
                            <Input name="que_permiten_en" value={formData.que_permiten_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">How to attend or sign up</label>
                            <Textarea name="como_participar_en" value={formData.como_participar_en || ''} onChange={handleChange} rows={2} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Fun facts</label>
                            <Textarea name="curiosidades_en" value={formData.curiosidades_en || ''} onChange={handleChange} rows={2} />
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </form>
    );
};
