import React from 'react';

export const DEFAULT_COLUMNS = ['씬 번호', '이미지', '구도', '대사', '행동'];

export const COMPOSITION_OPTIONS = {
  direction: [
    { name: '정면', description: '카메라가 피사체를 정면에서 바라봅니다.' },
    { name: '상단', description: '하이앵글. 피사체를 위에서 아래로 내려다봅니다.' },
    { name: '하단', description: '로우앵글. 피사체를 아래에서 위로 올려다봅니다.' },
    { name: '좌측', description: '카메라가 피사체의 왼쪽에서 촬영합니다.' },
    { name: '우측', description: '카메라가 피사체의 오른쪽에서 촬영합니다.' },
    { name: '후방', description: '피사체의 등 뒤에서 촬영합니다.' },
  ],
  angle: [
    { name: '초광각', description: '넓은 풍경을 담거나 공간을 왜곡하여 보여줍니다. (24mm 이하)' },
    { name: '광각', description: '표준보다 넓은 영역을 보여줍니다. (24-35mm)' },
    { name: '표준', description: '사람의 시야와 가장 유사한 화각입니다. (35-70mm)' },
    { name: '망원', description: '멀리 있는 피사체를 가까이 당겨 찍습니다. (70mm 이상)' },
  ],
  framing: [
    { name: 'ECU (익스트림 클로즈업)', description: '눈, 입 등 특정 부분을 극도로 확대합니다.' },
    { name: 'CU (클로즈업)', description: '얼굴 전체가 화면에 가득 차게 잡습니다.' },
    { name: 'MCU (미디엄 클로즈업)', description: '가슴 윗부분부터 머리까지 보여줍니다.' },
    { name: 'MS (미디엄 샷)', description: '허리 윗부분부터 머리까지 보여줍니다.' },
    { name: 'MLS (미디엄 롱 샷)', description: '무릎 윗부분부터 머리까지 보여줍니다.' },
    { name: 'LS (롱 샷)', description: '인물 전체와 주변 배경 일부를 보여줍니다.' },
  ],
  layout: [
    { name: '삼분할', description: '화면을 3x3 격자로 나누고 주요 요소를 교차점에 배치합니다.' },
    { name: '대칭', description: '화면 중앙을 기준으로 좌우 또는 상하가 균형을 이룹니다.' },
    { name: '리드룸', description: '인물이 바라보거나 움직이는 방향에 여백을 둡니다.' },
    { name: '헤드룸', description: '인물 머리 위에 적절한 공간을 확보합니다.' },
  ],
  lighting: [
    { name: '하이키', description: '전체적으로 밝고 부드러운 조명입니다.' },
    { name: '로우키', description: '어둡고 그림자가 강조되는 조명입니다.' },
    { name: '역광', description: '피사체 뒤에서 빛이 들어와 실루엣을 만듭니다.' },
    { name: '사이드', description: '측면에서 빛을 비춰 입체감을 강조합니다.' },
    { name: '탑', description: '피사체 바로 위에서 비추는 조명입니다.' },
    { name: '램브란트', description: '얼굴 한쪽에 삼각형 빛이 생기는 조명 기법입니다.' },
  ],
};

export const ICONS = {
  help: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.79 4 4 0 .863-.27 1.66-.744 2.267l-1.423 1.423a2.5 2.5 0 01-3.536 0l-2.828-2.829a2.5 2.5 0 010-3.536z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01" /></svg>,
  close: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>,
  edit: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>,
  spinner: <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>,
  delete: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>,
  add: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>,
  export: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>,
};
