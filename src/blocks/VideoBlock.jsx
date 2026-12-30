import s from './blocks.module.css';
import MediaUploader from '../components/MediaUploader.jsx';
import RichText from '../components/RichText.jsx';
import Fields from './fields/Fields.jsx';
import { TextInput } from '../components/ui/Field.jsx';

const EXTRAS = [
  { kind: 'image', key: 'poster', label: 'Picture shown before it plays' },
  { kind: 'file', key: 'captions', accept: '.vtt', noun: 'captions file', label: 'Captions', hint: 'A .vtt file. Learners who can’t hear the sound need these.' }
];

export default {
  type: 'video',
  label: 'Video',
  icon: 'video',
  variants: [['', 'Standard'], ['wide', 'Wide'], ['side', 'Video left, text right'], ['side-right', 'Text left, video right']],
  create: () => ({ src: '', caption: '' }),
  Editor: function VideoEditor({ block, onChange }) {
    return (
      <figure className={s.media}>
        {block.src && <video src={'/' + block.src} controls preload="metadata" />}
        <MediaUploader accept="video/*" label="video" icon="video" compact={!!block.src} onUpload={(src) => onChange({ src })} />
        {block.src && (
          <>
            <TextInput className={`rl-field ${s.cap}`} placeholder="Caption (optional)" value={block.caption || ''} onChange={(e) => onChange({ caption: e.target.value })} />
            <Fields fields={EXTRAS} value={block} onChange={onChange} />
          </>
        )}
        {['side', 'side-right'].includes(block.variant) && (
          <div className={s.mediaText}><RichText value={block.html || ''} placeholder="Text shown beside the video" onChange={onChange} /></div>
        )}
      </figure>
    );
  }
};
