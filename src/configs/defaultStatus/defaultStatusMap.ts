//用于定义默认状态的映射表
import singleSelectDefaultStatus from './SingleSelect';
import MultiSelectDefaultStatus from './MultiSelect';
import OptionSelectDefaultStatus from './OptionSelect';
import SinglePicSelectDefaultStatus from './SinglePicSelect';
import MultiPicSelectDefaultStatus from './MultiPicSelect';
import TextNoteDefaultStatus from './TextNote';
export const defaultStatusMap = {
  'single-select': singleSelectDefaultStatus,
  'multi-select': MultiSelectDefaultStatus,
  'option-select': OptionSelectDefaultStatus,
  'single-pic-select': SinglePicSelectDefaultStatus,
  'multi-pic-select': MultiPicSelectDefaultStatus,
  'text-note': TextNoteDefaultStatus,
  'personal-info-gender': singleSelectDefaultStatus,
  'personal-info-education': singleSelectDefaultStatus,
};
