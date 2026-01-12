export interface PaywallComponent {
  id: string;
  type: 'header' | 'feature-list' | 'pricing-cards' | 'cta-button' | 'footer' | 'image' | 'text';
  data: any;
  style: {
    backgroundColor?: string;
    textColor?: string;
    fontSize?: string;
    fontWeight?: string;
    padding?: string;
    margin?: string;
    borderRadius?: string;
    alignment?: 'left' | 'center' | 'right';
  };
  order: number;
}

export interface PaywallTemplate {
  id: string;
  name: string;
  description: string;
  category: 'minimal' | 'feature-rich' | 'promotional' | 'premium';
  thumbnail: string;
  components: PaywallComponent[];
  defaultProducts: string[];
}

export interface Paywall {
  id: string;
  name: string;
  description?: string;
  app_id: string;
  project_id: string;
  template_id?: string;
  components: PaywallComponent[];
  products: string[];
  offering_id?: string;
  targeting: {
    countries?: string[];
    languages?: string[];
    platforms?: ('ios' | 'android')[];
    userSegments?: string[];
    rules?: TargetingRule[];
  };
  settings: {
    closeButton: boolean;
    backgroundDismiss: boolean;
    displayDuration?: number;
    frequency: 'once' | 'session' | 'daily' | 'always';
  };
  analytics: {
    impressions: number;
    conversions: number;
    conversionRate: number;
    revenue: number;
  };
  status: 'draft' | 'active' | 'paused' | 'archived';
  created_at: number;
  updated_at: number;
  published_at?: number;
}

export interface PaywallVariant {
  id: string;
  paywall_id: string;
  name: string;
  description?: string;
  components: PaywallComponent[];
  trafficAllocation: number; // Percentage 0-100
  analytics: {
    impressions: number;
    conversions: number;
    conversionRate: number;
    revenue: number;
  };
  status: 'active' | 'paused';
  created_at: number;
}

export interface PaywallFeature {
  id: string;
  icon?: string;
  title: string;
  description: string;
  highlighted?: boolean;
}

export interface PaywallPricingOption {
  product_id: string;
  highlighted?: boolean;
  badge?: string;
  customPrice?: string;
  customDescription?: string;
}

// Component data interfaces
export interface HeaderComponentData {
  title: string;
  subtitle?: string;
  image?: string;
}

export interface FeatureListComponentData {
  title?: string;
  features: PaywallFeature[];
  layout: 'list' | 'grid' | 'minimal';
}

export interface PricingCardsComponentData {
  title?: string;
  options: PaywallPricingOption[];
  layout: 'horizontal' | 'vertical' | 'compact';
  showPrices: boolean;
  showTrialInfo: boolean;
}

export interface CTAButtonComponentData {
  text: string;
  secondaryText?: string;
  action: 'purchase' | 'trial' | 'restore' | 'close';
  product_id?: string;
}

export interface TextComponentData {
  content: string;
  isMarkdown?: boolean;
}

export interface ImageComponentData {
  url: string;
  alt: string;
  aspectRatio: '1:1' | '16:9' | '4:3' | 'auto';
}

// Targeting and Offerings
export interface Offering {
  id: string;
  name: string;
  description?: string;
  app_id: string;
  project_id: string;
  products: string[];
  paywall_id?: string;
  is_default: boolean;
  metadata?: Record<string, any>;
  created_at: number;
  updated_at: number;
}

export interface TargetingRule {
  id: string;
  name: string;
  description?: string;
  offering_id: string;
  conditions: TargetingCondition[];
  priority: number;
  enabled: boolean;
  created_at: number;
  updated_at: number;
}

export interface TargetingCondition {
  id: string;
  type: 'attribute' | 'segment' | 'location' | 'device' | 'app_version' | 'subscription_status' | 'custom';
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater_than' | 'less_than' | 'in' | 'not_in';
  key: string;
  value: string | string[] | number;
  logic?: 'and' | 'or';
}

export interface CustomerSegment {
  id: string;
  name: string;
  description?: string;
  conditions: TargetingCondition[];
  customer_count?: number;
  created_at: number;
  updated_at: number;
}

// Experiments
export interface Experiment {
  id: string;
  name: string;
  description?: string;
  app_id: string;
  project_id: string;
  hypothesis?: string;
  variants: ExperimentVariant[];
  enrollment_criteria: TargetingCondition[];
  sample_size?: number;
  duration_days?: number;
  status: 'draft' | 'running' | 'paused' | 'completed' | 'archived';
  start_date?: number;
  end_date?: number;
  winner_variant_id?: string;
  confidence_level: number;
  analytics: ExperimentAnalytics;
  created_at: number;
  updated_at: number;
}

export interface ExperimentVariant {
  id: string;
  name: string;
  description?: string;
  offering_id: string;
  paywall_id?: string;
  traffic_allocation: number; // Percentage 0-100
  is_control: boolean;
  analytics: {
    participants: number;
    impressions: number;
    conversions: number;
    conversionRate: number;
    revenue: number;
    arpu: number;
    ltv?: number;
  };
}

export interface ExperimentAnalytics {
  total_participants: number;
  total_impressions: number;
  total_conversions: number;
  total_revenue: number;
  average_conversion_rate: number;
  confidence_interval?: {
    lower: number;
    upper: number;
  };
  statistical_significance?: boolean;
  days_running: number;
  estimated_completion_date?: number;
}

// Template definitions
export const PAYWALL_TEMPLATES: PaywallTemplate[] = [
  {
    id: 'minimal-subscription',
    name: 'Minimal Subscription',
    description: 'Clean and simple paywall focused on core value proposition',
    category: 'minimal',
    thumbnail: '/templates/minimal.png',
    components: [
      {
        id: 'header-1',
        type: 'header',
        data: {
          title: 'Unlock Premium Features',
          subtitle: 'Get unlimited access to all premium features'
        },
        style: {
          textColor: '#1a1a1a',
          fontSize: '28px',
          fontWeight: 'bold',
          alignment: 'center',
          padding: '24px'
        },
        order: 1
      },
      {
        id: 'pricing-1',
        type: 'pricing-cards',
        data: {
          options: [],
          layout: 'vertical',
          showPrices: true,
          showTrialInfo: true
        },
        style: {
          padding: '16px'
        },
        order: 2
      },
      {
        id: 'cta-1',
        type: 'cta-button',
        data: {
          text: 'Start Free Trial',
          action: 'trial'
        },
        style: {
          backgroundColor: '#007AFF',
          textColor: '#FFFFFF',
          fontSize: '18px',
          fontWeight: 'bold',
          padding: '16px 32px',
          borderRadius: '12px',
          alignment: 'center'
        },
        order: 3
      }
    ],
    defaultProducts: []
  },
  {
    id: 'feature-rich',
    name: 'Feature Rich',
    description: 'Comprehensive paywall with detailed feature breakdown',
    category: 'feature-rich',
    thumbnail: '/templates/feature-rich.png',
    components: [
      {
        id: 'header-1',
        type: 'header',
        data: {
          title: 'Upgrade to Premium',
          subtitle: 'Unlock powerful features and boost your productivity'
        },
        style: {
          textColor: '#1a1a1a',
          fontSize: '24px',
          fontWeight: 'bold',
          alignment: 'center',
          padding: '24px'
        },
        order: 1
      },
      {
        id: 'features-1',
        type: 'feature-list',
        data: {
          title: 'What you get:',
          features: [
            {
              id: 'f1',
              icon: '✨',
              title: 'Advanced Features',
              description: 'Access to all premium tools and capabilities'
            },
            {
              id: 'f2',
              icon: '🚀',
              title: 'Priority Support',
              description: 'Get help when you need it most'
            },
            {
              id: 'f3',
              icon: '📊',
              title: 'Detailed Analytics',
              description: 'Deep insights into your usage and performance'
            }
          ],
          layout: 'list'
        },
        style: {
          padding: '16px'
        },
        order: 2
      },
      {
        id: 'pricing-1',
        type: 'pricing-cards',
        data: {
          options: [],
          layout: 'horizontal',
          showPrices: true,
          showTrialInfo: true
        },
        style: {
          padding: '16px'
        },
        order: 3
      },
      {
        id: 'cta-1',
        type: 'cta-button',
        data: {
          text: 'Try Premium Free',
          secondaryText: 'No commitment, cancel anytime',
          action: 'trial'
        },
        style: {
          backgroundColor: '#34C759',
          textColor: '#FFFFFF',
          fontSize: '18px',
          fontWeight: 'bold',
          padding: '16px 32px',
          borderRadius: '12px',
          alignment: 'center'
        },
        order: 4
      }
    ],
    defaultProducts: []
  },
  {
    id: 'promotional',
    name: 'Limited Time Offer',
    description: 'Urgency-driven paywall with promotional messaging',
    category: 'promotional',
    thumbnail: '/templates/promotional.png',
    components: [
      {
        id: 'header-1',
        type: 'header',
        data: {
          title: '🔥 Limited Time Offer!',
          subtitle: 'Save 50% on your first year - ends soon!'
        },
        style: {
          backgroundColor: '#FF3B30',
          textColor: '#FFFFFF',
          fontSize: '24px',
          fontWeight: 'bold',
          alignment: 'center',
          padding: '24px',
          borderRadius: '12px'
        },
        order: 1
      },
      {
        id: 'pricing-1',
        type: 'pricing-cards',
        data: {
          options: [],
          layout: 'vertical',
          showPrices: true,
          showTrialInfo: false
        },
        style: {
          padding: '16px'
        },
        order: 2
      },
      {
        id: 'cta-1',
        type: 'cta-button',
        data: {
          text: 'Claim This Offer',
          secondaryText: 'Limited time only!',
          action: 'purchase'
        },
        style: {
          backgroundColor: '#FF9500',
          textColor: '#FFFFFF',
          fontSize: '20px',
          fontWeight: 'bold',
          padding: '18px 36px',
          borderRadius: '12px',
          alignment: 'center'
        },
        order: 3
      }
    ],
    defaultProducts: []
  }
];

// Component type definitions for the builder
export const COMPONENT_TYPES = [
  {
    type: 'header',
    name: 'Header',
    icon: '📄',
    description: 'Title and subtitle section',
    defaultData: {
      title: 'Your App Name',
      subtitle: 'Unlock premium features'
    }
  },
  {
    type: 'feature-list',
    name: 'Feature List',
    icon: '📋',
    description: 'List of app features and benefits',
    defaultData: {
      features: [
        {
          id: 'f1',
          icon: '✨',
          title: 'Feature 1',
          description: 'Description of this feature'
        }
      ],
      layout: 'list'
    }
  },
  {
    type: 'pricing-cards',
    name: 'Pricing Cards',
    icon: '💳',
    description: 'Product pricing options',
    defaultData: {
      options: [],
      layout: 'vertical',
      showPrices: true,
      showTrialInfo: true
    }
  },
  {
    type: 'cta-button',
    name: 'CTA Button',
    icon: '🔘',
    description: 'Call-to-action button',
    defaultData: {
      text: 'Get Started',
      action: 'trial'
    }
  },
  {
    type: 'text',
    name: 'Text Block',
    icon: '📝',
    description: 'Custom text content',
    defaultData: {
      content: 'Your custom text here'
    }
  },
  {
    type: 'image',
    name: 'Image',
    icon: '🖼️',
    description: 'Image or illustration',
    defaultData: {
      url: '',
      alt: 'Image',
      aspectRatio: 'auto'
    }
  }
];

export const DEFAULT_STYLE = {
  backgroundColor: '#FFFFFF',
  textColor: '#1a1a1a',
  fontSize: '16px',
  fontWeight: 'normal',
  padding: '16px',
  margin: '0px',
  borderRadius: '8px',
  alignment: 'center' as const
};