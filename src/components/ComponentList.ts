import { createComponentList } from './catalog/componentRegistry';

let _componentList = createComponentList();

export const getComponentList = () => _componentList;

export const refreshComponentList = () => {
  _componentList = createComponentList();
};
