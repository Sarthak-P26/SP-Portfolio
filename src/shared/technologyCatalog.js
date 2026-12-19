// Curated technologies and subject icons for the private admin library.
import { SiSass, SiSvelte, SiAstro, SiRedux, SiMui, SiNuxt, SiNestjs, SiLaravel, SiSpring, SiPrisma, SiGraphql, SiJest, SiWebpack, SiBabel, SiNpm, SiYarn, SiPnpm, SiPhp, SiRuby, SiRubyonrails, SiWordpress, SiGo, SiRust, SiElixir, SiAndroid, SiKotlin, SiSwift, SiExpo, SiIonic, SiElectron, SiTauri, SiUnity, SiUnrealengine, SiReact, SiDotnet, SiGradle, SiApachemaven, SiR, SiScipy, SiPolars, SiPlotly, SiGeopandas, SiApachespark, SiApachehadoop, SiKeras, SiOpencv, SiHuggingface, SiLangchain, SiKaggle, SiAnaconda, SiMlflow, SiStreamlit, SiGradio, SiOptuna, SiWeightsandbiases, SiNvidia, SiGooglecolab, SiSqlite, SiPostgresql, SiSnowflake, SiDatabricks, SiGooglebigquery, SiApacheairflow, SiApachekafka, SiJupyter } from 'react-icons/si';
import { FaChartBar, FaChartLine, FaChartArea, FaFileExcel, FaDatabase, FaCalculator, FaChartPie, FaRobot, FaBrain, FaLanguage, FaEye, FaMagic, FaJava, FaCode } from 'react-icons/fa';
import { IoLogoTableau } from 'react-icons/io5';

export const technologyCatalog = {
  'Web development': {
    Java: FaJava,
    'C#': FaCode,
    "Sass": SiSass,
    "Svelte": SiSvelte,
    "Astro": SiAstro,
    "Redux": SiRedux,
    "Material UI": SiMui,
    "Nuxt": SiNuxt,
    "NestJS": SiNestjs,
    "Laravel": SiLaravel,
    "Spring": SiSpring,
    "Prisma": SiPrisma,
    "GraphQL": SiGraphql,
    "Jest": SiJest,
    "Webpack": SiWebpack,
    "Babel": SiBabel,
    "npm": SiNpm,
    "Yarn": SiYarn,
    "pnpm": SiPnpm,
    "PHP": SiPhp,
    "Ruby": SiRuby,
    "Ruby on Rails": SiRubyonrails,
    "WordPress": SiWordpress,
    "Go": SiGo,
    "Rust": SiRust,
    "Elixir": SiElixir
  },
  'App development': {
    "Android": SiAndroid,
    "Kotlin": SiKotlin,
    "Swift": SiSwift,
    "Expo": SiExpo,
    "Ionic": SiIonic,
    "Electron": SiElectron,
    "Tauri": SiTauri,
    "Unity": SiUnity,
    "Unreal Engine": SiUnrealengine,
    "React Native": SiReact,
    ".NET": SiDotnet,
    "Gradle": SiGradle,
    "Apache Maven": SiApachemaven
  },
  'Data analysis': {
    'Power Query': FaChartBar,
    DAX: FaCalculator,
    'D3.js': FaChartLine,
    "R": SiR,
    "SciPy": SiScipy,
    "Polars": SiPolars,
    "Plotly": SiPlotly,
    "GeoPandas": SiGeopandas,
    "Apache Spark": SiApachespark,
    "Apache Hadoop": SiApachehadoop,
    "Tableau": IoLogoTableau,
    "Power BI": FaChartBar,
    "Matplotlib": FaChartLine,
    "Seaborn": FaChartArea,
    "Microsoft Excel": FaFileExcel,
    "SQL": FaDatabase,
    "Statistics": FaCalculator,
    "Data visualization": FaChartPie
  },
  'AI and machine learning': {
    XGBoost: FaChartLine,
    JAX: FaCalculator,
    statsmodels: FaChartArea,
    "Keras": SiKeras,
    "OpenCV": SiOpencv,
    "Hugging Face": SiHuggingface,
    "LangChain": SiLangchain,
    "Kaggle": SiKaggle,
    "Anaconda": SiAnaconda,
    "MLflow": SiMlflow,
    "Streamlit": SiStreamlit,
    "Gradio": SiGradio,
    "Optuna": SiOptuna,
    "Weights & Biases": SiWeightsandbiases,
    "NVIDIA": SiNvidia,
    "Google Colab": SiGooglecolab,
    "Machine learning": FaRobot,
    "Deep learning": FaBrain,
    "Data science": FaChartLine,
    "Natural language processing": FaLanguage,
    "Computer vision": FaEye,
    "Generative AI": FaMagic
  },
  'Databases and data platforms': {
    "SQLite": SiSqlite,
    "PostgreSQL": SiPostgresql,
    "Snowflake": SiSnowflake,
    "Databricks": SiDatabricks,
    "BigQuery": SiGooglebigquery,
    "Apache Airflow": SiApacheairflow,
    "Apache Kafka": SiApachekafka,
    "Jupyter": SiJupyter
  }
};

export const catalogIcons = Object.assign({}, ...Object.values(technologyCatalog));

