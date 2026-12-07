import { createContext, useContext, useReducer } from 'react';
import { createDiagramState, diagramReducer } from './diagramReducer';

const DiagramContext = createContext();

export const DiagramProvider = ({ children, initialDiagram }) => {
  const [state, dispatch] = useReducer(diagramReducer, initialDiagram, createDiagramState);
  return <DiagramContext.Provider value={{ state, dispatch }}>{children}</DiagramContext.Provider>;
};

export const useDiagram = () => useContext(DiagramContext);
