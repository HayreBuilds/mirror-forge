import { useState } from 'react';
import axios from 'axios';

export const useCodeGenerator = () => {
  const [code, setCode] = useState('');
  const [generating, setGenerating] = useState(false);

  const generate = async (prompt: string, language: string) => {
    setGenerating(true);
    try {
      const res = await axios.post('/api/forge/generate', { prompt, language });
      setCode(res.data.code);
    } finally {
      setGenerating(false);
    }
  };

  return { code, generating, generate };
};
