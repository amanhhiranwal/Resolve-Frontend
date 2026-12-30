import s from './blocks.module.css';
import MediaUploader from '../components/MediaUploader.jsx';
import RichText from '../components/RichText.jsx';
import { TextInput } from '../components/ui/Field.jsx';

export default {
  type: 'image',
  label: 'Image',
  icon: 'image',
  variants: [['', 'Standard'], ['wide', 'Wide'], ['full', 'Edge to edge'], ['side', 'Image left, text right'], ['side-right', 'Text left, image right'], ['overlay', 'Text on image']],
  create: () => ({ src: '', alt: '', caption: '' }),
  Editor: function ImageEditor({ block, onChange }) {
    return (
      <figure className={s.media}>
        {block.src && <img src={'/' + block.src} alt={block.alt || ''} />}
        <MediaUploader accept="image/*" label="image" compact={!!block.src} onUpload={(src) => onChange({ src })} />
        {block.src && (
          <>
            <TextInput className={`rl-field ${s.cap}`} placeholder="Caption (optional)" value={block.caption || ''} onChange={(e) => onChange({ caption: e.target.value })} />
            <TextInput className={`rl-field ${s.cap}`} placeholder="Describe the picture for people who can’t see it" value={block.alt || ''} onChange={(e) => onChange({ alt: e.target.value })} />
          </>
        )}
        {['side', 'side-right', 'overlay'].includes(block.variant) && (
          <div className={s.mediaText}><RichText value={block.html || ''} placeholder="Text shown with the image" onChange={onChange} /></div>
        )}
      </figure>
    );
  }
};
