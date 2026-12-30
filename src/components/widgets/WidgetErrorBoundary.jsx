import React from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * Lightweight per-widget Error Boundary.
 * Ensures a failing API/widget never breaks the rest of the news feed.
 */
export default class WidgetErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Kept quiet in production; can send to telemetry later
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-xs text-gray-500 flex items-center gap-2 min-h-[72px]">
          <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
          <span>यह लाइव विजेट अस्थायी रूप से अनुपलब्ध है। कृपया थोड़ी देर बाद प्रयास करें।</span>
        </div>
      );
    }
    return this.props.children;
  }
}
