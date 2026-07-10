import './Image.css';
import Text from '../Text/Text';
import { classNames } from '../../util';

function Image({ image, alt, className }) {
  if (!image) {
    return <Text>Image not found</Text>;
  }

  return (
    <div className={classNames.merge(className, 'image')}>
      <img src={image} alt={alt} />
    </div>
  );
}

export default Image;
