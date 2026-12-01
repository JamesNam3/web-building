import ExampleSection from './ExampleSection';
import ButtonSection from './ButtonSection';
import InputSection from './InputSection';
import NavigationSection from './NavigationSection';
import DropdownSection from './DropdownSection';
import CheckboxSection from './CheckboxSection';
import RadioSection from './RadioSection';
import SliderSection from './SliderSection';
import ModalSection from './ModalSection';
import CardSection from './CardSection';
import DragDropSection from './DragDropSection';
import ScrollSection from './ScrollSection';
import AnimationSection from './AnimationSection';
import MenuSection from './MenuSection';
import SidebarSection from './SidebarSection';
import HoverSection from './HoverSection';
import SwipeSection from './SwipeSection';
import FlexNavigationSection from './FlexNavigationSection';

// 섹션 레지스트리: 이 배열에 순서대로 추가하면 페이지에 자동으로 렌더링됩니다.
// { id, title, description?, component }
const sections = [
  {
    id: 'example',
    title: '예시 섹션',
    description: '섹션 추가 방법을 보여주는 템플릿입니다.',
    component: ExampleSection,
  },
  {
    id: 'button',
    title: 'Button',
    description: 'MUI Button의 variant(contained · outlined · text)와 color(primary · secondary · error) 조합입니다. 클릭하면 알림창이 표시됩니다.',
    component: ButtonSection,
  },
  {
    id: 'input',
    title: 'Input',
    description: 'MUI TextField의 variant(standard · outlined · filled)입니다. label과 placeholder가 설정되어 있고, 입력값이 오른쪽에 실시간으로 표시됩니다.',
    component: InputSection,
  },
  {
    id: 'navigation',
    title: 'Navigation',
    description: 'MUI AppBar와 Toolbar로 만든 내비게이션 바입니다. 메뉴를 클릭하면 메뉴명이 알림으로 표시되고, 모바일에서는 햄버거 메뉴로 바뀝니다.',
    component: NavigationSection,
  },
  {
    id: 'dropdown',
    title: 'Dropdown',
    description: 'MUI Select로 여러 옵션 중 하나를 선택하는 드롭다운입니다. 선택된 값이 오른쪽에 실시간으로 표시됩니다.',
    component: DropdownSection,
  },
  {
    id: 'checkbox',
    title: 'Checkbox',
    description: 'MUI Checkbox로 여러 항목을 선택할 수 있습니다. 전체 선택/해제가 가능하고, 선택된 항목 개수가 실시간으로 표시됩니다.',
    component: CheckboxSection,
  },
  {
    id: 'radio',
    title: 'Radio',
    description: 'MUI Radio와 RadioGroup으로 여러 옵션 중 하나만 선택할 수 있습니다. 선택된 옵션이 오른쪽에 표시됩니다.',
    component: RadioSection,
  },
  {
    id: 'slider',
    title: 'Slider',
    description: 'MUI Slider로 0부터 100까지 값을 조절합니다. 구간 표시(marks)가 있고, 현재 값이 실시간으로 표시됩니다.',
    component: SliderSection,
  },
  {
    id: 'modal',
    title: 'Modal',
    description: 'MUI Dialog로 만든 모달입니다. 버튼을 클릭하면 열리고, 확인·취소·닫기 버튼이나 배경 클릭으로 닫을 수 있습니다.',
    component: ModalSection,
  },
  {
    id: 'card',
    title: 'Card',
    description: 'MUI Card를 CardMedia · CardContent · CardActions로 구성하고 Grid로 배치했습니다. 카드에 마우스를 올리면 그림자가 깊어집니다.',
    component: CardSection,
  },
  {
    id: 'drag-drop',
    title: 'Drag & Drop',
    description: 'HTML5 Drag and Drop API로 아이템을 다른 영역으로 옮길 수 있습니다. 드래그 중인 아이템과 놓을 수 있는 영역이 강조 표시됩니다.',
    component: DragDropSection,
  },
  {
    id: 'scroll',
    title: 'Scroll',
    description: '고정 높이(300px)의 스크롤 컨테이너입니다. 아래로 스크롤하면 맨 위로 이동하는 Top 버튼이 나타납니다.',
    component: ScrollSection,
  },
  {
    id: 'animation',
    title: 'Animation',
    description: 'MUI Fade · Grow · Slide 트랜지션과 CSS 키프레임 애니메이션입니다. 버튼을 눌러 각 효과를 재생해 보세요.',
    component: AnimationSection,
  },
  {
    id: 'menu',
    title: 'Menu',
    description: 'MUI Menu로 만든 드롭다운 메뉴입니다. 버튼을 클릭하면 아이콘이 포함된 메뉴가 열리고, 선택한 메뉴가 오른쪽에 표시됩니다.',
    component: MenuSection,
  },
  {
    id: 'sidebar',
    title: 'Sidebar',
    description: 'MUI Drawer로 만든 사이드바입니다. 버튼으로 열고 닫을 수 있고, 왼쪽/오른쪽 위치를 고를 수 있습니다. 내부 링크를 누르면 해당 섹션으로 이동합니다.',
    component: SidebarSection,
  },
  {
    id: 'hover',
    title: 'Hover',
    description: 'MUI ButtonBase로 만든 카드에 마우스를 올리면 색상·크기·그림자 등 서로 다른 효과가 나타납니다. Tab 키로 포커스해도 같은 효과가 적용됩니다.',
    component: HoverSection,
  },
  {
    id: 'swipe',
    title: 'Swipe',
    description: 'react-swipeable로 만든 이미지 슬라이더입니다. 터치나 마우스로 좌우로 밀거나, 이전/다음 버튼으로 이동할 수 있습니다.',
    component: SwipeSection,
  },
  {
    id: 'flex-navigation',
    title: 'Flex Navigation',
    description: 'MUI 컴포넌트 없이 flexbox만으로 만든 내비게이션 바입니다. justify-content: space-between으로 로고와 메뉴를 양 끝에 배치하고, 메뉴 항목은 gap 15px로 간격을 둡니다. 마우스를 올리면 흰색으로 바뀝니다.',
    component: FlexNavigationSection,
  },
];

export default sections;
