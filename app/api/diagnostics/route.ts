import { NextResponse } from 'next/server';
import { supabase, supabaseAdmin } from '@/lib/supabase';

interface DiagnosticsData {
  timestamp: string;
  database: {
    connection: boolean;
    tables: Record<string, { exists: boolean; record_count: number; error?: string }>;
    policies: Record<string, any>;
    sample_data: { products?: any[] };
    status?: 'ready' | 'incomplete';
  };
}

export async function GET() {
  try {
    const diagnostics: DiagnosticsData = {
      timestamp: new Date().toISOString(),
      database: {
        connection: false,
        tables: {},
        policies: {},
        sample_data: {},
      },
    };

    // Testar conexão
    const client = supabaseAdmin || supabase;
    try {
      const { data, error } = await client.from('products').select('count').limit(1);
      diagnostics.database.connection = !error;
    } catch (err) {
      diagnostics.database.connection = false;
    }

    // Verificar tabelas
    const tables = ['products', 'product_variants', 'product_images'];
    for (const table of tables) {
      try {
        const { count, error } = await client
          .from(table)
          .select('*', { count: 'exact', head: true });

        diagnostics.database.tables[table] = {
          exists: !error,
          record_count: count || 0,
        };
      } catch (err) {
        diagnostics.database.tables[table] = {
          exists: false,
          record_count: 0,
          error: (err as Error).message,
        };
      }
    }

    // Verificar dados de exemplo
    try {
      const { data: products } = await client.from('products').select('id, name').limit(3);

      diagnostics.database.sample_data.products = products || [];
    } catch (err) {
      diagnostics.database.sample_data.products = [];
    }

    // Status geral
    const allTablesExist = Object.values(diagnostics.database.tables).every(
      (table: any) => table.exists
    );

    diagnostics.database.status = allTablesExist ? 'ready' : 'incomplete';

    return NextResponse.json({
      success: true,
      diagnostics,
      message: allTablesExist
        ? 'Banco de dados configurado corretamente!'
        : 'Execute o script SQL em migrations/complete_setup.sql',
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        message: 'Erro ao verificar configuração do banco',
      },
      { status: 500 }
    );
  }
}
