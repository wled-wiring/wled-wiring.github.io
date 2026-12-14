import { createContext } from 'react';
import { message } from 'antd';
import type { MessageInstance } from 'antd/es/message/interface';

/** The message instance of the page, shared by all components (WR8, review I-08). */
export const ComponentMessageContext = createContext<MessageInstance>(message);
