import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './components/App.jsx';
import './styles.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('React render error:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return React.createElement(
        'div',
        { style: { padding: '20px', color: 'red' } },
        '渲染错误: ' + this.state.error.message
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  React.createElement(ErrorBoundary, null, React.createElement(App))
);
