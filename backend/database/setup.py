#!/usr/bin/env python3
"""
Database Setup Script for AI Career Navigator
This script will create the necessary tables in Supabase
"""

import os
from dotenv import load_dotenv
from supabase import create_client

# Load environment variables
load_dotenv()

# Initialize Supabase client
url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_ANON_KEY")
supabase = create_client(url, key)

def setup_database():
    """Create database tables using SQL"""
    
    # Read the SQL schema
    with open('simple_schema.sql', 'r') as f:
        sql_schema = f.read()
    
    try:
        # Execute SQL schema
        response = supabase.rpc('exec_sql', {'sql': sql_schema}).execute()
        print("✅ Database tables created successfully!")
        return True
    except Exception as e:
        print(f"❌ Error creating tables: {e}")
        print("Please manually run the SQL in Supabase SQL Editor")
        return False

def test_connection():
    """Test database connection"""
    try:
        # Test basic connection
        response = supabase.table('profiles').select('*').limit(1).execute()
        print("✅ Database connection successful!")
        return True
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Setting up AI Career Navigator Database...")
    print("=" * 50)
    
    # Test connection first
    if test_connection():
        print("\n📝 Creating database tables...")
        setup_database()
    else:
        print("\n⚠️  Please check your database credentials in .env file")
        print("And run the SQL manually in Supabase SQL Editor")
