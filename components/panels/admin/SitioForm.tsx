import { toast } from "sonner";
import React, { useState, useEffect } from 'react';
import { Site } from '../../../types';
import { sitesService } from '../../../services/sites.service';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Textarea } from '../../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Save, ArrowLeft } from 'lucide-react';
import { ImageWithPositionField } from '../../shared/ImageWithPositionField';

interface SitioFormProps {
    siteId?: string | null;
    onClose: () => void;
    onSaved: () => void;
}

export const SitioForm: React.FC<SitioFormProps> = ({ siteId, onClose, onSaved }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<Partial<Site>>({
        nombre: '',
        tipo: '',
        descripcion: '',
        lat: 3.4516,
        lng: -76.5320, // Default to Cali
        logoUrl: '',
        status: 'draft',
        rating: 0,
        visitas: 0,
        importancia: '',
        datosHistoricos: '',
        gancho_emocional: '',
        por_que_ir: [],
        que_hacer: '',
        mejor_momento: '',
        ideal_para: [],
        duracion_sugerida: '',
        micro_reto: '',
        horario: '',
        tarifa: '',
        direccion: '',
    });

    useEffect(() => {
        if (siteId) {
            loadSite(siteId);
        }
    }, [siteId]);

    const loadSite = async (id: string) => {
        setLoading(true);
        const data = await sitesService.getById(id);
        if (data) setFormData(data);
        setLoading(false);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    };

    const handleArrayChange = (name: string, value: string) => {
        const arr = value.split(',').map(s => s.trim()).filter(Boolean);
        setFormData(prev => ({ ...prev, [name]: arr }));
    };

    const listText = (v?: string[]) => (v || []).join(', ');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const saved = siteId
                ? await sitesService.update(siteId, formData)
                : await sitesService.create({ ...formData, id: crypto.randomUUID() } as Site);
            if (!saved) {
                toast.error('No se pudo guardar el sitio. Revisá los datos e intentá de nuevo.');
                return;
            }
            onSaved();
        } catch (error) {
            console.error("Error saving site:", error);
            toast.error("Error al guardar el sitio.");
        } finally {
            setLoading(false);
        }
    };

    if (loading && siteId) {
        return <div className="p-10 text-center text-muted-foreground">Cargando sitio...</div>;
    }

    return (
        <form onSubmit={handleSubmit} className="max-w-4xl space-y-6 rounded-2xl border border-border bg-card p-4 sm:p-6">
            <div className="mb-5 flex items-center gap-2 border-b pb-4 sm:mb-6 sm:gap-4 sm:pb-6">
                <Button type="button" variant="ghost" size="icon" onClick={onClose} className="shrink-0">
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="min-w-0 flex-1">
                    <h2 className="truncate text-xl font-bold sm:text-2xl">{siteId ? 'Editar Sitio' : 'Nuevo Sitio'}</h2>
                    <p className="hidden text-sm text-muted-foreground min-[390px]:block">Gestiona la información del punto de interés.</p>
                </div>
                <div className="shrink-0">
                    <Button type="submit" disabled={loading} aria-label={loading ? 'Guardando sitio' : 'Guardar sitio'} className="h-10 w-10 px-0 sm:w-auto sm:px-4">
                        <Save className="h-4 w-4 sm:mr-2" />
                        <span className="hidden sm:inline">{loading ? 'Guardando...' : 'Guardar'}</span>
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="basic" className="w-full">
                <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto p-1 scrollbar-none">
                    <TabsTrigger value="basic" className="min-w-max flex-none">Básico</TabsTrigger>
                    <TabsTrigger value="details" className="min-w-max flex-none">Detalles e Historia</TabsTrigger>
                    <TabsTrigger value="experience" className="min-w-max flex-none">Activación & UX</TabsTrigger>
                    <TabsTrigger value="media" className="min-w-max flex-none">Media & Estado</TabsTrigger>
                    <TabsTrigger value="english" className="min-w-max flex-none">English</TabsTrigger>
                </TabsList>

                {/* BASIC INFO */}
                <TabsContent value="basic" className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Nombre del Sitio *</label>
                            <Input required name="nombre" value={formData.nombre || ''} onChange={handleChange} placeholder="Ej: Cristo Rey" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Tipo / Categoría *</label>
                            <Input required name="tipo" value={formData.tipo || ''} onChange={handleChange} placeholder="Ej: Monumento, Museo..." />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Descripción Principal *</label>
                            <Textarea required name="descripcion" value={formData.descripcion || ''} onChange={handleChange} rows={3} placeholder="Breve descripción del sitio..." />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Latitud *</label>
                            <Input required type="number" step="any" name="lat" value={formData.lat || ''} onChange={handleNumberChange} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Longitud *</label>
                            <Input required type="number" step="any" name="lng" value={formData.lng || ''} onChange={handleNumberChange} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Dirección</label>
                            <Input name="direccion" value={formData.direccion || ''} onChange={handleChange} placeholder="Dirección física" />
                        </div>
                    </div>
                </TabsContent>

                {/* DETAILS & HISTORY */}
                <TabsContent value="details" className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Importancia Cultural</label>
                            <Textarea name="importancia" value={formData.importancia || ''} onChange={handleChange} rows={2} placeholder="¿Por qué es importante?" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Datos Históricos</label>
                            <Textarea name="datosHistoricos" value={formData.datosHistoricos || ''} onChange={handleChange} rows={3} placeholder="Historia relevante..." />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold">Horario</label>
                                <Input name="horario" value={formData.horario || ''} onChange={handleChange} placeholder="Ej: Lunes a Viernes, 8am - 5pm" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold">Tarifa / Costo</label>
                                <Input name="tarifa" value={formData.tarifa || ''} onChange={handleChange} placeholder="Ej: Entrada libre, o $10.000 COP" />
                            </div>
                        </div>
                    </div>
                </TabsContent>

                {/* EXPERIENCE & ACTIVATION */}
                <TabsContent value="experience" className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold text-primary">Gancho Emocional</label>
                            <Input name="gancho_emocional" value={formData.gancho_emocional || ''} onChange={handleChange} placeholder="Frase corta de impacto para atraer la visita..." />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">¿Qué hacer aquí?</label>
                            <Textarea name="que_hacer" value={formData.que_hacer || ''} onChange={handleChange} rows={2} placeholder="Actividades sugeridas en el sitio..." />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Micro-Reto Gamificado</label>
                            <Input name="micro_reto" value={formData.micro_reto || ''} onChange={handleChange} placeholder="Ej: Tómate una foto con la estatua" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Duración Sugerida</label>
                            <Input name="duracion_sugerida" value={formData.duracion_sugerida || ''} onChange={handleChange} placeholder="Ej: 1-2 horas" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Mejor Momento para ir</label>
                            <Input name="mejor_momento" value={formData.mejor_momento || ''} onChange={handleChange} placeholder="Ej: Al atardecer" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Por qué ir (separado por comas)</label>
                            <Input value={(formData.por_que_ir || []).join(', ')} onChange={e => handleArrayChange('por_que_ir', e.target.value)} placeholder="Ej: Vistas, Historia, Naturaleza" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Ideal Para (separado por comas)</label>
                            <Input value={(formData.ideal_para || []).join(', ')} onChange={e => handleArrayChange('ideal_para', e.target.value)} placeholder="Ej: Familia, Parejas, Fotografía" />
                        </div>
                    </div>
                </TabsContent>

                {/* MEDIA & STATUS */}
                <TabsContent value="media" className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 gap-4">
                        <ImageWithPositionField
                            label="URL de la Imagen Principal"
                            required
                            url={formData.logoUrl || ''}
                            onUrlChange={(url) => setFormData(prev => ({ ...prev, logoUrl: url }))}
                            position={formData.image_position ?? null}
                            onPositionChange={(pos) => setFormData(prev => ({ ...prev, image_position: pos }))}
                            placeholder="https://..."
                            aspectClassName="aspect-[16/9]"
                            helpText="El encuadre se usa en la ficha del sitio y las tarjetas."
                        />
                        <div className="space-y-2 max-w-xs">
                            <label className="text-sm font-semibold">Estado Editorial</label>
                            <select 
                                name="status" 
                                value={formData.status || 'draft'} 
                                onChange={handleChange}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="draft">Borrador (Oculto)</option>
                                <option value="published">Publicado</option>
                                <option value="archived">Archivado</option>
                            </select>
                        </div>
                    </div>
                </TabsContent>

                {/* ENGLISH */}
                <TabsContent value="english" className="space-y-4 pt-4">
                    <p className="text-xs text-muted-foreground">Versión en inglés que ve quien usa la app en inglés. Lo que quede vacío se muestra en español.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Name</label>
                            <Input name="nombre_en" value={formData.nombre_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Type / Category</label>
                            <Input name="tipo_en" value={formData.tipo_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Description</label>
                            <Textarea name="descripcion_en" value={formData.descripcion_en || ''} onChange={handleChange} rows={3} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Cultural importance</label>
                            <Textarea name="importancia_en" value={formData.importancia_en || ''} onChange={handleChange} rows={2} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Historical facts</label>
                            <Textarea name="datosHistoricos_en" value={formData.datosHistoricos_en || ''} onChange={handleChange} rows={3} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Opening hours</label>
                            <Input name="horario_en" value={formData.horario_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Admission</label>
                            <Input name="tarifa_en" value={formData.tarifa_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">Emotional hook</label>
                            <Input name="gancho_emocional_en" value={formData.gancho_emocional_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold">What to do here</label>
                            <Textarea name="que_hacer_en" value={formData.que_hacer_en || ''} onChange={handleChange} rows={2} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Micro-challenge</label>
                            <Input name="micro_reto_en" value={formData.micro_reto_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Suggested duration</label>
                            <Input name="duracion_sugerida_en" value={formData.duracion_sugerida_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Best time to go</label>
                            <Input name="mejor_momento_en" value={formData.mejor_momento_en || ''} onChange={handleChange} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Why go (comma separated)</label>
                            <Input value={listText(formData.por_que_ir_en)} onChange={e => handleArrayChange('por_que_ir_en', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Ideal for (comma separated)</label>
                            <Input value={listText(formData.ideal_para_en)} onChange={e => handleArrayChange('ideal_para_en', e.target.value)} />
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </form>
    );
};
