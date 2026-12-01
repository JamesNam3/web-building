import MainLayout from './layouts/MainLayout';
import SectionWrapper from './components/ui/SectionWrapper';
import sections from './components/sections';

export default function App() {
  return (
    <MainLayout title="UI Test" subtitle="React + MUI UI 요소 모음">
      {sections.map(({ id, title, description, component: Section }, i) => (
        <SectionWrapper key={id} id={id} index={i + 1} title={title} description={description}>
          <Section />
        </SectionWrapper>
      ))}
    </MainLayout>
  );
}
